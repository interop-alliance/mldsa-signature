import { test, expect } from '@playwright/test'

// Smoke test: loads the source in a real browser and runs one sign + verify
// round trip.
test('mldsa44-jcs-2024 signs and verifies in browser', async ({ page }) => {
  await page.goto('/test/index.html')
  const verified = await page.evaluate(async () => {
    // Variable specifier (not a literal) so tsc doesn't try to resolve the
    // Vite-served URL; the dev server resolves it at runtime.
    const harnessUrl = '/test/browser/harness.ts'
    const harness = await import(harnessUrl)
    return harness.roundTripJcs()
  })
  expect(verified).toBe(true)
})
