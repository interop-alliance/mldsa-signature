/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
import type { MldsaAlgorithm } from '@interop/mldsa-multikey'
import { canonize } from './canonize.js'
import { createProofValue } from './createProofValue.js'
import { createVerifier } from './createVerifier.js'
import {
  createVerifyDataFn,
  modifySignProofOptionsAndDocument,
  modifyVerifyProofOptionsAndDocument,
  type CreateVerifyDataFn,
  type DigestFn
} from './createVerifyData.js'

/**
 * The parameters that set one ML-DSA JCS cryptosuite apart from another.
 */
export interface MldsaJcsParameters {
  name: string
  algorithm: MldsaAlgorithm
  digest: DigestFn
}

/**
 * The members that the sign and verify cryptosuites share.
 */
interface MldsaJcsCryptosuite {
  name: string
  canonize: typeof canonize
  requiredAlgorithm: string[]
  createVerifyData: CreateVerifyDataFn
}

/**
 * An ML-DSA JCS cryptosuite for signing.
 */
export interface MldsaJcsSignCryptosuite extends MldsaJcsCryptosuite {
  createVerifier: () => never
  createProofValue: typeof createProofValue
}

/**
 * An ML-DSA JCS cryptosuite for verifying.
 */
export interface MldsaJcsVerifyCryptosuite extends MldsaJcsCryptosuite {
  createVerifier: typeof createVerifier
}

/**
 * Creates the cryptosuite to pass to `DataIntegrityProof` when signing.
 *
 * @param options {object}
 * @param options.name {string} The name of the cryptosuite.
 * @param options.algorithm {MldsaAlgorithm} The key algorithm that a signer
 *   must use.
 * @param options.digest {DigestFn} The hash function of the cryptosuite.
 * @returns {MldsaJcsSignCryptosuite} The sign cryptosuite.
 */
export function createSignCryptosuite({
  name,
  algorithm,
  digest
}: MldsaJcsParameters): MldsaJcsSignCryptosuite {
  return {
    name,
    canonize,
    requiredAlgorithm: [algorithm],
    createVerifier: _throwSignUsageError,
    createVerifyData: createVerifyDataFn({
      name,
      digest,
      modifyProofOptionsAndDocument: modifySignProofOptionsAndDocument
    }),
    createProofValue
  }
}

/**
 * Creates the cryptosuite to pass to `DataIntegrityProof` when verifying.
 *
 * @param options {object}
 * @param options.name {string} The name of the cryptosuite.
 * @param options.algorithm {MldsaAlgorithm} The key algorithm that a verifier
 *   must use.
 * @param options.digest {DigestFn} The hash function of the cryptosuite.
 * @returns {MldsaJcsVerifyCryptosuite} The verify cryptosuite.
 */
export function createVerifyCryptosuite({
  name,
  algorithm,
  digest
}: MldsaJcsParameters): MldsaJcsVerifyCryptosuite {
  return {
    name,
    canonize,
    requiredAlgorithm: [algorithm],
    createVerifier,
    createVerifyData: createVerifyDataFn({
      name,
      digest,
      modifyProofOptionsAndDocument: modifyVerifyProofOptionsAndDocument
    })
  }
}

/**
 * Throws, because the sign cryptosuite cannot create a verifier.
 *
 * @returns {never} Always throws.
 */
function _throwSignUsageError(): never {
  throw new Error('This cryptosuite must only be used with "sign".')
}
