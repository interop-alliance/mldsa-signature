// Browser harness: imported via the Vite dev server inside page.evaluate.
// Reuses the node mock data, document loader, and sign/verify helpers.
import { signDocument, verifyDocument } from '../node/helpers.js'
import { credential } from '../node/mock-data.js'

/**
 * Signs the mock credential, then verifies it.
 *
 * @returns {Promise<boolean>} Whether the signed credential verified.
 */
export async function roundTripJcs(): Promise<boolean> {
  const signed = await signDocument(structuredClone(credential))
  const result = await verifyDocument(signed)
  return result.verified
}
