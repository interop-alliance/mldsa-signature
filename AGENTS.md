# Agent Guidelines

## Overview

TypeScript library providing ML-DSA Data Integrity cryptosuites for use with
`@interop/data-integrity-proof` and `@interop/jsonld-signatures`. It currently
ships one suite, `mldsa44-jcs-2024` (JCS canonicalization, ML-DSA-44 keys). Keys
come from `@interop/mldsa-multikey`.

### Source layout

- `src/core/` -- pieces that every suite shares: the verifier factory, the
  required algorithm list, and SHA-256.
- `src/mldsa44-jcs-2024/` -- the JCS suite: canonicalization, verify data, and
  proof value encoding. A new suite gets its own sibling directory and its own
  subpath export in `package.json`.
- `src/baseX.ts` -- encodings, re-exported from `@scure/base`.

The suite ships as two factory functions, `createSignCryptosuite()` and
`createVerifyCryptosuite()`. Their results are passed to
`new DataIntegrityProof({ cryptosuite, signer })`.

## Toolchain & Project Layout

### Package Manager

Use `pnpm` (not `npm` or `yarn`). The lockfile is `pnpm-lock.yaml`. Install deps
with `pnpm install`; run scripts with `pnpm run <script>` or `pnpm <script>`.

### Build

The library is built with `tsc` (not `vite build`). `vite.config.ts` exists only
to configure Vitest and to run `vite dev` as a server for Playwright. Running
`pnpm run build` compiles `src/` to `dist/` via `tsconfig.json`.

### Two tsconfigs

- `tsconfig.json` — library build only; includes `src/**/*`
- `tsconfig.dev.json` — extends the above with `noEmit: true`; adds `test/**/*`,
  `vite.config.ts`, and `playwright.config.ts` so ESLint's type-aware rules
  cover all files

Do not add test files to `tsconfig.json` — they would be emitted into `dist/`.

### Tests

- `test/node/` — Vitest unit tests (`pnpm run test:node`); run in Node
- `test/browser/` — Playwright tests (`pnpm run test:browser`); run in real
  Chromium via a Vite dev server (`pnpm run dev`)

The `dev` script exists solely to give Playwright a server that can serve and
transform TypeScript source files on the fly. There is no browser app. The
server runs on a dedicated port (5184, `strictPort`), so Playwright cannot reuse
another checkout's dev server.

### ESM & import paths

The package is ESM-only (`"type": "module"`). Local imports must use the `.js`
extension even though source files are `.ts` — e.g.
`import { createSignCryptosuite } from '../../src/index.js'`. TypeScript's
`moduleResolution: Bundler` resolves these to the `.ts` source at compile time.

## Conventions

Code style, refactoring, JSDoc, comment, and error-handling conventions live in
@CONTRIBUTING.md -- follow them.
