/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
/**
 * Sign and verify helpers shared by the node tests and the browser harness.
 * This file must not import Vitest, since the browser harness loads it.
 */
import { DataIntegrityProof } from '@interop/data-integrity-proof'
import jsigs from '@interop/jsonld-signatures'
import type { MldsaAlgorithm } from '@interop/mldsa-multikey'
import type { IDocumentLoader } from '@interop/data-integrity-core/loader'
import { documentLoader } from './documentLoader.js'
import { importKeyPair, suites } from './keys.js'

const {
  purposes: { AssertionProofPurpose }
} = jsigs as any

/**
 * The fixed `created` date for proofs that the tests sign.
 */
export const proofDate = '2026-04-12T21:29:24Z'

/**
 * Finds the cryptosuite under test that requires a key algorithm.
 *
 * @param algorithm {MldsaAlgorithm} The key algorithm.
 * @returns {object} The cryptosuite module.
 */
function cryptosuiteFor(
  algorithm: MldsaAlgorithm
): (typeof suites)[number]['cryptosuite'] {
  const suite = suites.find(entry => entry.algorithm === algorithm)
  if (!suite) {
    throw new Error(`No cryptosuite for "${algorithm}".`)
  }
  return suite.cryptosuite
}

/**
 * Signs a document with the mock key pair and the sign cryptosuite.
 *
 * @param options {object}
 * @param options.unsignedDocument {object} The document to sign, which is
 *   modified.
 * @param [options.algorithm] {MldsaAlgorithm} The key algorithm, which selects
 *   the cryptosuite.
 * @returns {Promise<any>} The signed document.
 */
export async function signDocument({
  unsignedDocument,
  algorithm = 'ML-DSA-44'
}: {
  unsignedDocument: object
  algorithm?: MldsaAlgorithm
}): Promise<any> {
  const keyPair = await importKeyPair(algorithm)
  const suite = new DataIntegrityProof({
    signer: keyPair.signer(),
    date: proofDate,
    cryptosuite: cryptosuiteFor(algorithm).createSignCryptosuite()
  })
  return jsigs.sign(unsignedDocument, {
    suite,
    purpose: new AssertionProofPurpose(),
    documentLoader
  })
}

/**
 * Verifies a signed document with the verify cryptosuite.
 *
 * @param options {object}
 * @param options.signedDocument {object} The signed document.
 * @param [options.algorithm] {MldsaAlgorithm} The key algorithm, which selects
 *   the cryptosuite.
 * @param [options.loader] {IDocumentLoader} The document loader to resolve the
 *   verification method with.
 * @returns {Promise<any>} The verification result.
 */
export async function verifyDocument({
  signedDocument,
  algorithm = 'ML-DSA-44',
  loader = documentLoader
}: {
  signedDocument: object
  algorithm?: MldsaAlgorithm
  loader?: IDocumentLoader
}): Promise<any> {
  return jsigs.verify(signedDocument, {
    suite: new DataIntegrityProof({
      cryptosuite: cryptosuiteFor(algorithm).createVerifyCryptosuite()
    }),
    purpose: new AssertionProofPurpose(),
    documentLoader: loader
  })
}
