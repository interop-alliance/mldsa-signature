import { defineConfig } from 'vitest/config'

// Dedicated port for this package's dev server (Playwright's baseURL matches).
// Vite's default 5173 collides with other checkouts' dev servers, and
// Playwright would then reuse the foreign server. `strictPort` turns any
// remaining collision into a loud failure.
const DEV_SERVER_PORT = 5184

export default defineConfig({
  server: {
    port: DEV_SERVER_PORT,
    strictPort: true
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
})
