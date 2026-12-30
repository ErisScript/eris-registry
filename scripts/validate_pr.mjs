#!/usr/bin/env node
// Validates PR changes in eris-registry:
// - Schema & naming checks
// - Duplicate package check
// - Immutability checks (no deleting packages/versions, no changing repository, no mutating existing versions)
// - Live HTTPS tarball verification (HTTP 200, SHA-256 match, eris.toml present in archive)
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const CHECK_ALL = process.argv.includes("--all");
const SKIP_NETWORK = process.argv.includes("--no-network");
const BASE_REF = process.env.BASE_REF || "origin/main";

const NAME_RE = /^[a-z][a-z0-9_-]{0,63}$/;
const SEMVER_RE = /^[0-9]+\.[0-9]+\.[0-9]+([+-][0-9A-Za-z.-]+)?$/;
const SHA256_RE = /^[0-9a-f]{64}$/;

const errors = [];

function git(args) {
  return execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();
}

function validateSchema(meta, relPath) {
  if (!meta || typeof meta !== "object" || Array.isArray(meta)) {
    errors.push(`${relPath}: root must be an object`);
    return false;
  }
  const okBefore = errors.length;
  if (typeof meta.name !== "string" || !NAME_RE.test(meta.name)) {
    errors.push(`${relPath}: invalid name '${meta.name}'`);
  } else {
    const expected = path.posix.join("packages", meta.name[0], `${meta.name}.json`);
    if (relPath !== expected) {
      errors.push(`${relPath}: must be placed at '${expected}'`);
    }
  }
  if (typeof meta.description !== "string" || meta.description.trim().length === 0) {
    errors.push(`${relPath}: description is required`);
  }
  if (typeof meta.repository !== "string" || !/^https:\/\/github\.com\/[^/]+\/[^/]+$/.test(meta.repository)) {
    errors.push(`${relPath}: repository must match https://github.com/<owner>/<repo>`);
  }
  if (typeof meta.license !== "string" || meta.license.trim().length === 0) {
    errors.push(`${relPath}: license is required`);
  }
  if (!Array.isArray(meta.authors) || meta.authors.length === 0) {
    errors.push(`${relPath}: authors must be a non-empty array`);
  }
  if (!Array.isArray(meta.keywords)) {
    errors.push(`${relPath}: keywords must be an array`);
  }
  if (!meta.versions || typeof meta.versions !== "object" || Array.isArray(meta.versions)) {
    errors.push(`${relPath}: versions must be an object`);
  } else {
    const keys = Object.keys(meta.versions);
    if (keys.length === 0) {
      errors.push(`${relPath}: versions must not be empty`);
    }
    for (const ver of keys) {
      if (!SEMVER_RE.test(ver)) {
        errors.push(`${relPath}: invalid semver '${ver}'`);
      }
      const v = meta.versions[ver];
      if (!v || typeof v !== "object") {
        errors.push(`${relPath}: version '${ver}' must be an object`);
        continue;
      }
      if (typeof v.tag !== "string" || v.tag.length === 0) errors.push(`${relPath}@${ver}: tag required`);
      if (typeof v.tarball !== "string" || !v.tarball.startsWith("https://")) errors.push(`${relPath}@${ver}: https tarball required`);
      if (typeof v.sha256 !== "string" || !SHA256_RE.test(v.sha256)) errors.push(`${relPath}@${ver}: invalid sha256`);
      if (typeof v.eris !== "string" || v.eris.length === 0) errors.push(`${relPath}@${ver}: eris requirement required`);
    }
    if (!Object.prototype.hasOwnProperty.call(meta.versions, meta.latest)) {
      errors.push(`${relPath}: latest '${meta.latest}' missing from versions`);
    }
  }
  return errors.length === okBefore;
}

async function verifyTarball(relPath, ver, v) {
  const res = await fetch(v.tarball, { redirect: "follow" });
  if (!res.ok) {
    errors.push(`${relPath}@${ver}: tarball download failed (HTTP ${res.status}): ${v.tarball}`);
    return;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const hash = crypto.createHash("sha256").update(buf).digest("hex");
  if (hash !== v.sha256) {
    errors.push(`${relPath}@${ver}: sha256 mismatch (expected ${v.sha256}, got ${hash})`);
    return;
  }
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "eris-reg-check-"));
  const tgz = path.join(tmpDir, "pkg.tar.gz");
  try {
    fs.writeFileSync(tgz, buf);
    const listing = execFileSync("tar", ["-tzf", tgz], { encoding: "utf8" });
    const hasManifest = listing.split("\n").some((line) => /(^|\/)eris\.toml$/.test(line.trim()));
    if (!hasManifest) {
      errors.push(`${relPath}@${ver}: archive does not contain eris.toml`);
    }
  } catch (e) {
    errors.push(`${relPath}@${ver}: failed to inspect tarball: ${e.message}`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function main() {
  if (CHECK_ALL) {
    const pkgDir = path.join(ROOT, "packages");
    let count = 0;
    if (fs.existsSync(pkgDir)) {
      for (const prefix of fs.readdirSync(pkgDir)) {
        const d = path.join(pkgDir, prefix);
        if (!fs.statSync(d).isDirectory()) continue;
        for (const f of fs.readdirSync(d)) {
          if (!f.endsWith(".json")) continue;
          count++;
          const rel = path.posix.join("packages", prefix, f);
          const meta = JSON.parse(fs.readFileSync(path.join(d, f), "utf8"));
          validateSchema(meta, rel);
        }
      }
    }
    if (errors.length > 0) {
      console.error("Validation failed:\n" + errors.map((e) => `  - ${e}`).join("\n"));
      process.exit(1);
    }
    console.log(`All package metadata valid (${count} packages).`);
    return;
  }

  let diffOut = "";
  try {
    diffOut = git(["diff", "--name-status", `${BASE_REF}...HEAD`]);
  } catch {
    console.log(`Base ref '${BASE_REF}' not found; running --all schema check.`);
    process.argv.push("--all");
    return main();
  }
  if (!diffOut) {
    console.log("No changed files in PR.");
    return;
  }

  const lines = diffOut.split("\n").filter(Boolean);
  const newVersions = [];
  for (const line of lines) {
    const [status, filePath, newPath] = line.split("\t");
    const target = status.startsWith("R") ? newPath : filePath;
    if (status === "D" && filePath.startsWith("packages/")) {
      errors.push(`${filePath}: deleting published packages is forbidden`);
      continue;
    }
    if (!target.startsWith("packages/") || !target.endsWith(".json")) {
      continue;
    }
    const abs = path.join(ROOT, target);
    if (!fs.existsSync(abs)) continue;
    let meta;
    try {
      meta = JSON.parse(fs.readFileSync(abs, "utf8"));
    } catch (e) {
      errors.push(`${target}: invalid JSON: ${e.message}`);
      continue;
    }
    if (!validateSchema(meta, target)) continue;

    let baseMeta = null;
    if (status === "M" || status.startsWith("R")) {
      try {
        baseMeta = JSON.parse(git(["show", `${BASE_REF}:${filePath}`]));
      } catch {
        baseMeta = null;
      }
    }
    if (baseMeta) {
      if (baseMeta.repository !== meta.repository) {
        errors.push(`${target}: changing repository URL is forbidden (${baseMeta.repository} -> ${meta.repository})`);
      }
      if (baseMeta.name !== meta.name) {
        errors.push(`${target}: changing package name is forbidden (${baseMeta.name} -> ${meta.name})`);
      }
      for (const [ver, oldInfo] of Object.entries(baseMeta.versions || {})) {
        const curInfo = meta.versions[ver];
        if (!curInfo) {
          errors.push(`${target}: removing published version '${ver}' is forbidden`);
          continue;
        }
        if (curInfo.tag !== oldInfo.tag || curInfo.tarball !== oldInfo.tarball || curInfo.sha256 !== oldInfo.sha256) {
          errors.push(`${target}: mutating published version '${ver}' is forbidden`);
        }
      }
    }
    for (const [ver, info] of Object.entries(meta.versions)) {
      if (!baseMeta || !baseMeta.versions || !baseMeta.versions[ver]) {
        newVersions.push([target, ver, info]);
      }
    }
  }

  if (!SKIP_NETWORK) {
    for (const [rel, ver, info] of newVersions) {
      await verifyTarball(rel, ver, info);
    }
  }

  if (errors.length > 0) {
    console.error("PR validation failed:\n" + errors.map((e) => `  - ${e}`).join("\n"));
    process.exit(1);
  }
  console.log(`PR validation OK (${newVersions.length} new version(s) verified).`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
