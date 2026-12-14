/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
import { sha512digest } from '@interop/data-integrity-core/sha2digest'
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
export const name = 'mldsa87-jcs-2024'

/**
 * The parameters of the cryptosuite: ML-DSA-87 keys (NIST security category
 * 5) and SHA-512 hashes.
 */
const parameters: MldsaJcsParameters = {
  name,
  algorithm: 'ML-DSA-87',
  digest: sha512digest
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
