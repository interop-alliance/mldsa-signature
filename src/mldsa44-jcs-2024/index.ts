/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
import { createVerifier } from '../core/createVerifier.js'
import { requiredAlgorithm } from '../core/requiredAlgorithm.js'
import { canonize } from './canonize.js'
import { createProofValue } from './createProofValue.js'
import {
  createVerifyDataFn,
  modifySignProofOptionsAndDocument,
  modifyVerifyProofOptionsAndDocument,
  type CreateVerifyDataFn
} from './createVerifyData.js'
import { name } from './name.js'

/**
 * The members that the sign and verify cryptosuites share.
 */
interface Mldsa44JcsCryptosuite {
  name: string
  canonize: typeof canonize
  requiredAlgorithm: string[]
  createVerifyData: CreateVerifyDataFn
}

/**
 * The `mldsa44-jcs-2024` cryptosuite for signing.
 */
export interface Mldsa44JcsSignCryptosuite extends Mldsa44JcsCryptosuite {
  createVerifier: () => never
  createProofValue: typeof createProofValue
}

/**
 * The `mldsa44-jcs-2024` cryptosuite for verifying.
 */
export interface Mldsa44JcsVerifyCryptosuite extends Mldsa44JcsCryptosuite {
  createVerifier: typeof createVerifier
}

/**
 * Creates the cryptosuite to pass to `DataIntegrityProof` when signing.
 *
 * @returns {Mldsa44JcsSignCryptosuite} The sign cryptosuite.
 */
export function createSignCryptosuite(): Mldsa44JcsSignCryptosuite {
  return {
    name,
    canonize,
    requiredAlgorithm,
    createVerifier: _throwSignUsageError,
    createVerifyData: createVerifyDataFn(modifySignProofOptionsAndDocument),
    createProofValue
  }
}

/**
 * Creates the cryptosuite to pass to `DataIntegrityProof` when verifying.
 *
 * @returns {Mldsa44JcsVerifyCryptosuite} The verify cryptosuite.
 */
export function createVerifyCryptosuite(): Mldsa44JcsVerifyCryptosuite {
  return {
    name,
    canonize,
    requiredAlgorithm,
    createVerifier,
    createVerifyData: createVerifyDataFn(modifyVerifyProofOptionsAndDocument)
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
