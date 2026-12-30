# Contributing to Eris Registry

To register or update a package in the ErisScript Registry, open a Pull Request that adds or updates a single JSON file at:

```
packages/<first-letter-of-name>/<name>.json
```

## Metadata Format

```json
{
  "name": "my-pkg",
  "description": "Short one-line description of your ErisScript package",
  "repository": "https://github.com/owner/my-pkg",
  "license": "MIT",
  "authors": ["Your Name"],
  "keywords": ["utility", "cli"],
  "latest": "1.0.0",
  "versions": {
    "1.0.0": {
      "tag": "v1.0.0",
      "tarball": "https://github.com/owner/my-pkg/archive/refs/tags/v1.0.0.tar.gz",
      "sha256": "<64-char-lowercase-hex-sha256>",
      "eris": ">=1.3.0"
    }
  }
}
```

## Rules Enforced by CI

1. Package names must match `^[a-z][a-z0-9_-]{0,63}$`.
2. File path must match `packages/<name[0]>/<name>.json`.
3. `versions` keys must be valid semver (`MAJOR.MINOR.PATCH` with optional prerelease/build suffix), and `latest` must exist in `versions`.
4. Published versions are **immutable**:
   - You may not delete an existing package or an already-published version.
   - You may not change `repository` of an existing package.
   - You may not modify `tag`, `tarball`, or `sha256` of an already-published version.
5. Every newly added version must have:
   - An HTTPS `tarball` URL returning HTTP 200.
   - Exact matching lowercase SHA-256 digest (`sha256sum <file.tar.gz>`).
   - An `eris.toml` manifest inside the archive root.

## Local Validation

```bash
node scripts/validate_pr.mjs --all
node scripts/build_index.mjs
```
