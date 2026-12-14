import { defineConfig, devices } from '@playwright/test'

// Must match the dev server port in vite.config.ts.
const baseURL = 'http://localhost:5184'

export default defineConfig({
  testDir: './test/browser',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL,
    trace: 'on-first-retry'
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ],
  webServer: {
    command: 'pnpm run dev',
    url: `${baseURL}/test/index.html`,
    reuseExistingServer: !process.env.CI
  }
})
