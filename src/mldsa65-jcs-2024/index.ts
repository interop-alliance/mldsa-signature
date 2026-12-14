/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
import { sha384digest } from '@interop/data-integrity-core/sha2digest'
import {
  createSignCryptosuite as createSign,
  createVerifyCryptosuite as createVerify,
  type MldsaJcsParameters,
  type MldsaJcsSignCryptosuite,
  type MldsaJcsVerifyCryptosuite
} from '../core/createCryptosuite.js'

/**
 * The name of the cryptosuite, as it appears in `proof.cryptosuite`.
 */
export const name = 'mldsa65-jcs-2024'

/**
 * The parameters of the cryptosuite: ML-DSA-65 keys (NIST security category
 * 3) and SHA-384 hashes.
 */
const parameters: MldsaJcsParameters = {
  name,
  algorithm: 'ML-DSA-65',
  digest: sha384digest
}

/**
 * Creates the cryptosuite to pass to `DataIntegrityProof` when signing.
 *
 * @returns {MldsaJcsSignCryptosuite} The sign cryptosuite.
 */
export function createSignCryptosuite(): MldsaJcsSignCryptosuite {
  return createSign(parameters)
}

/**
 * Creates the cryptosuite to pass to `DataIntegrityProof` when verifying.
 *
 * @returns {MldsaJcsVerifyCryptosuite} The verify cryptosuite.
 */
export function createVerifyCryptosuite(): MldsaJcsVerifyCryptosuite {
  return createVerify(parameters)
}
