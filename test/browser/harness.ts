// Browser harness: imported via the Vite dev server inside page.evaluate.
// Reuses the node mock data and document loader.
import { DataIntegrityProof } from '@interop/data-integrity-proof'
import jsigs from '@interop/jsonld-signatures'
import * as MldsaMultikey from '@interop/mldsa-multikey'
import {
  createSignCryptosuite,
  createVerifyCryptosuite
} from '../../src/index.js'
import { documentLoader } from '../node/documentLoader.js'
import { credential, mldsaMultikeyKeyPair } from '../node/mock-data.js'

const {
  purposes: { AssertionProofPurpose }
} = jsigs as any

/**
 * Signs the mock credential, then verifies it.
 *
 * @returns {Promise<boolean>} Whether the signed credential verified.
 */
export async function roundTripJcs(): Promise<boolean> {
  const keyPair = await MldsaMultikey.from({
    key: { ...mldsaMultikeyKeyPair }
  })
  const signed = await jsigs.sign(JSON.parse(JSON.stringify(credential)), {
    suite: new DataIntegrityProof({
      signer: keyPair.signer(),
      cryptosuite: createSignCryptosuite()
    }),
    purpose: new AssertionProofPurpose(),
    documentLoader
  })
  const result = await jsigs.verify(signed, {
    suite: new DataIntegrityProof({ cryptosuite: createVerifyCryptosuite() }),
    purpose: new AssertionProofPurpose(),
    documentLoader
  })
  return result.verified
}
