import { test, expect } from '@playwright/test'

// Smoke test: loads the source in a real browser and runs one sign + verify
// round trip per cryptosuite.
test('each cryptosuite signs and verifies in browser', async ({ page }) => {
  await page.goto('/test/index.html')
  const verified = await page.evaluate(async () => {
    // Variable specifier (not a literal) so tsc doesn't try to resolve the
    // Vite-served URL; the dev server resolves it at runtime.
    const harnessUrl = '/test/browser/harness.ts'
    const harness = await import(harnessUrl)
    return harness.roundTripJcs()
  })
  expect(verified).toEqual({
    'mldsa44-jcs-2024': true,
    'mldsa65-jcs-2024': true,
    'mldsa87-jcs-2024': true
  })
})
