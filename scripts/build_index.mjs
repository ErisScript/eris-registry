#!/usr/bin/env node
// Builds index.json, site/data/index.json, and site/data/search.json from packages/*/*.json.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const PACKAGES_DIR = path.join(ROOT, "packages");
const CHECK_ONLY = process.argv.includes("--check");

const NAME_RE = /^[a-z][a-z0-9_-]{0,63}$/;
const SEMVER_RE = /^[0-9]+\.[0-9]+\.[0-9]+([+-][0-9A-Za-z.-]+)?$/;
const SHA256_RE = /^[0-9a-f]{64}$/;

function validateMeta(meta, relPath) {
  const errs = [];
  if (!meta || typeof meta !== "object" || Array.isArray(meta)) {
    return [`${relPath}: root must be an object`];
  }
  const { name, description, repository, license, authors, keywords, latest, versions } = meta;
  if (typeof name !== "string" || !NAME_RE.test(name)) {
    errs.push(`${relPath}: invalid name '${name}'`);
  } else {
    const expected = path.posix.join("packages", name[0], `${name}.json`);
    if (relPath !== expected) {
      errs.push(`${relPath}: expected file path '${expected}'`);
    }
  }
  if (typeof description !== "string" || description.trim().length === 0) {
    errs.push(`${relPath}: description is required`);
  }
  if (typeof repository !== "string" || !/^https:\/\/github\.com\/[^/]+\/[^/]+$/.test(repository)) {
    errs.push(`${relPath}: repository must be an https://github.com/<owner>/<repo> URL`);
  }
  if (typeof license !== "string" || license.trim().length === 0) {
    errs.push(`${relPath}: license is required`);
  }
  if (!Array.isArray(authors) || authors.length === 0) {
    errs.push(`${relPath}: authors must be a non-empty array`);
  }
  if (!Array.isArray(keywords)) {
    errs.push(`${relPath}: keywords must be an array`);
  }
  if (!versions || typeof versions !== "object" || Array.isArray(versions)) {
    errs.push(`${relPath}: versions must be an object`);
  } else {
    const keys = Object.keys(versions);
    if (keys.length === 0) {
      errs.push(`${relPath}: versions must not be empty`);
    }
    for (const ver of keys) {
      if (!SEMVER_RE.test(ver)) {
        errs.push(`${relPath}: invalid semver key '${ver}'`);
      }
      const v = versions[ver];
      if (!v || typeof v !== "object") {
        errs.push(`${relPath}: version '${ver}' must be an object`);
        continue;
      }
      if (typeof v.tag !== "string" || v.tag.length === 0) {
        errs.push(`${relPath}: version '${ver}' missing tag`);
      }
      if (typeof v.tarball !== "string" || !v.tarball.startsWith("https://")) {
        errs.push(`${relPath}: version '${ver}' tarball must start with https://`);
      }
      if (typeof v.sha256 !== "string" || !SHA256_RE.test(v.sha256)) {
        errs.push(`${relPath}: version '${ver}' sha256 must be 64 lowercase hex chars`);
      }
      if (typeof v.eris !== "string" || v.eris.length === 0) {
        errs.push(`${relPath}: version '${ver}' missing eris version requirement`);
      }
    }
    if (typeof latest !== "string" || !Object.prototype.hasOwnProperty.call(versions, latest)) {
      errs.push(`${relPath}: latest '${latest}' not found in versions`);
    }
  }
  return errs;
}

const packages = [];
const seen = new Set();
const errors = [];

if (fs.existsSync(PACKAGES_DIR)) {
  for (const prefix of fs.readdirSync(PACKAGES_DIR).sort()) {
    const pdir = path.join(PACKAGES_DIR, prefix);
    if (!fs.statSync(pdir).isDirectory()) continue;
    for (const file of fs.readdirSync(pdir).sort()) {
      if (!file.endsWith(".json")) continue;
      const full = path.join(pdir, file);
      const rel = path.posix.join("packages", prefix, file);
      let meta;
      try {
        meta = JSON.parse(fs.readFileSync(full, "utf8"));
      } catch (e) {
        errors.push(`${rel}: invalid JSON: ${e.message}`);
        continue;
      }
      const merrs = validateMeta(meta, rel);
      if (merrs.length > 0) {
        errors.push(...merrs);
        continue;
      }
      if (seen.has(meta.name)) {
        errors.push(`${rel}: duplicate package name '${meta.name}'`);
        continue;
      }
      seen.add(meta.name);
      packages.push({
        name: meta.name,
        description: meta.description,
        repository: meta.repository,
        license: meta.license,
        authors: meta.authors,
        keywords: meta.keywords,
        latest: meta.latest,
        versionCount: Object.keys(meta.versions).length,
        versions: meta.versions,
        path: rel,
      });
    }
  }
}

if (errors.length > 0) {
  console.error("Index validation failed:\n" + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}

packages.sort((a, b) => a.name.localeCompare(b.name));

const indexObj = {
  schemaVersion: 1,
  count: packages.length,
  packages: packages.map((p) => ({
    name: p.name,
    description: p.description,
    repository: p.repository,
    license: p.license,
    authors: p.authors,
    keywords: p.keywords,
    latest: p.latest,
    versionCount: p.versionCount,
    path: p.path,
  })),
};

const searchObj = {
  schemaVersion: 1,
  count: packages.length,
  items: packages.map((p) => ({
    name: p.name,
    description: p.description,
    repository: p.repository,
    license: p.license,
    authors: p.authors,
    keywords: p.keywords,
    latest: p.latest,
    versions: p.versions,
  })),
};

const indexJson = JSON.stringify(indexObj, null, 2) + "\n";
const searchJson = JSON.stringify(searchObj, null, 2) + "\n";

const targets = [
  [path.join(ROOT, "index.json"), indexJson],
  [path.join(ROOT, "site", "data", "index.json"), indexJson],
  [path.join(ROOT, "site", "data", "search.json"), searchJson],
];

if (CHECK_ONLY) {
  let mismatch = false;
  for (const [t, content] of targets) {
    if (!fs.existsSync(t) || fs.readFileSync(t, "utf8") !== content) {
      console.error(`Out of date: ${path.relative(ROOT, t)}`);
      mismatch = true;
    }
  }
  if (mismatch) {
    console.error("Run: node scripts/build_index.mjs");
    process.exit(1);
  }
  console.log(`Index check OK (${packages.length} packages).`);
} else {
  for (const [t, content] of targets) {
    fs.mkdirSync(path.dirname(t), { recursive: true });
    fs.writeFileSync(t, content, "utf8");
  }
  console.log(`Built index.json and site/data/*.json (${packages.length} packages).`);
}
