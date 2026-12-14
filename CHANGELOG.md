# @interop/mldsa-cryptosuite Changelog

## 2.0.0 - TBD

### Added

- TypeScript type declarations.
- The `./mldsa44-jcs-2024` subpath export.

### Changed

- **BREAKING**: Rename the package to `@interop/mldsa-cryptosuite`.
- **BREAKING**: Require Node.js 24 or later.
- **BREAKING**: Use `@interop/mldsa-multikey` as the key library. Secret key
  seeds are read from `secretSeedMultibase`.
- Convert the source to TypeScript.
- Replace `base64url-universal` with `@scure/base`.
- Run tests with vitest and playwright.
- Hash with `node:crypto` in Node.js, WebCrypto in browsers, and `@noble/hashes`
  in React Native, selected by the `browser` and `react-native` fields in
  `package.json`.

## 1.0.0 - 2026-05-26

### Added

- Initial version.
