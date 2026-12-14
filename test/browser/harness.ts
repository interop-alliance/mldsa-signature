// Browser harness: imported via the Vite dev server inside page.evaluate.
// Reuses the node mock data, document loader, and sign/verify helpers.
import { signDocument, verifyDocument } from '../node/helpers.js'
import { suites } from '../node/keys.js'
import { credential } from '../node/mock-data.js'

/**
 * Signs the mock credential with each cryptosuite, then verifies it.
 *
 * @returns {Promise<Record<string, boolean>>} Whether the signed credential
 *   verified, by cryptosuite name.
 */
export async function roundTripJcs(): Promise<Record<string, boolean>> {
  const verified: Record<string, boolean> = {}
  for (const { algorithm, cryptosuite } of suites) {
    const signed = await signDocument({
      unsignedDocument: structuredClone(credential),
      algorithm
    })
    const result = await verifyDocument({ signedDocument: signed, algorithm })
    verified[cryptosuite.name] = result.verified
  }
  return verified
}
