/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
/**
 * Sign and verify helpers shared by the node tests and the browser harness.
 * This file must not import Vitest, since the browser harness loads it.
 */
import { DataIntegrityProof } from '@interop/data-integrity-proof'
import jsigs from '@interop/jsonld-signatures'
import * as MldsaMultikey from '@interop/mldsa-multikey'
import {
  createSignCryptosuite,
  createVerifyCryptosuite
} from '../../src/index.js'
import { documentLoader } from './documentLoader.js'
import { mldsaMultikeyKeyPair } from './mock-data.js'

const {
  purposes: { AssertionProofPurpose }
} = jsigs as any

/**
 * The fixed `created` date for proofs that the tests sign.
 */
export const proofDate = '2026-04-12T21:29:24Z'

/**
 * Imports a fresh copy of the mock key pair.
 *
 * @returns {Promise<any>} The key pair.
 */
export async function importKeyPair(): Promise<any> {
  return MldsaMultikey.from({ key: { ...mldsaMultikeyKeyPair } })
}

/**
 * Signs a document with the mock key pair and the sign cryptosuite.
 *
 * @param unsignedDocument {object} The document to sign, which is modified.
 * @returns {Promise<any>} The signed document.
 */
export async function signDocument(unsignedDocument: object): Promise<any> {
  const keyPair = await importKeyPair()
  const suite = new DataIntegrityProof({
    signer: keyPair.signer(),
    date: proofDate,
    cryptosuite: createSignCryptosuite()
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
 * @param signedDocument {object} The signed document.
 * @returns {Promise<any>} The verification result.
 */
export async function verifyDocument(signedDocument: object): Promise<any> {
  return jsigs.verify(signedDocument, {
    suite: new DataIntegrityProof({ cryptosuite: createVerifyCryptosuite() }),
    purpose: new AssertionProofPurpose(),
    documentLoader
  })
}
