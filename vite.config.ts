import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// In the browser (Playwright dev server) core/sha256.js must resolve to the
// WebCrypto variant instead of the node:crypto one. The package.json `browser`
// field handles this for the built dist. For the TS source served by Vite,
// alias any specifier ending in core/sha256.js to the browser file. (Matched
// only outside Vitest's 'test' mode.)
const sha256Browser = fileURLToPath(
  new URL('./src/core/sha256-browser.ts', import.meta.url)
)

// Dedicated port for this package's dev server (Playwright's baseURL matches).
// Vite's default 5173 collides with other checkouts' dev servers, and
// Playwright would then reuse the foreign server. `strictPort` turns any
// remaining collision into a loud failure.
const DEV_SERVER_PORT = 5184

export default defineConfig(({ mode }) => ({
  server: {
    port: DEV_SERVER_PORT,
    strictPort: true
  },
  resolve: {
    alias:
      mode !== 'test'
        ? [{ find: /^.*\/core\/sha256\.js$/, replacement: sha256Browser }]
        : []
  },
  test: {
    include: ['test/node/**/*.test.ts'],
    testTimeout: 30000,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.ts']
    }
  }
}))
