# @interop/mldsa-signature Changelog

## 2.0.2 - 2026-12-14

### Changed

- SHA-2 digests come from `@interop/data-integrity-core/sha2digest`.
  `@interop/data-integrity-proof` is no longer a runtime dependency.

## 2.0.1 - 2026-12-14

### Changed

- JCS canonicalization uses `json-canonicalize` in place of `canonicalize`.
  Output is unchanged for valid JSON input.

## 2.0.0 - 2026-12-14

### Added

- TypeScript type declarations.
- The `./mldsa44-jcs-2024` subpath export.
- The `mldsa65-jcs-2024` cryptosuite (ML-DSA-65 keys, SHA-384 hashes), as the
  `./mldsa65-jcs-2024` subpath export and the `mldsa65Jcs2024` export.
- The `mldsa87-jcs-2024` cryptosuite (ML-DSA-87 keys, SHA-512 hashes), as the
  `./mldsa87-jcs-2024` subpath export and the `mldsa87Jcs2024` export.
- The `mldsa44Jcs2024` export.

### Changed

- **BREAKING**: Rename the package to `@interop/mldsa-signature`.
- **BREAKING**: Require Node.js 24 or later.
- **BREAKING**: Use `@interop/mldsa-multikey` as the key library. Secret key
  seeds are read from `secretSeedMultibase`.
- Convert the source to TypeScript.
- Replace `base64url-universal` with `@scure/base`.
- Run tests with vitest and playwright.
- Hash with `sha256digest()`, `sha384digest()` and `sha512digest()` from
  `@interop/data-integrity-proof`, which select `node:crypto`, WebCrypto, or
  `@noble/hashes` per environment.

## 1.0.0 - 2026-05-26

### Added

- Initial version.
