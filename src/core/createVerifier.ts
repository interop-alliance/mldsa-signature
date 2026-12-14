/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
import * as MldsaMultikey from '@interop/mldsa-multikey'
import type {
  IVerificationMethod,
  IVerifier
} from '@interop/data-integrity-core'

/**
 * Creates a verifier from a verification method that holds an ML-DSA key.
 *
 * @param options {object}
 * @param options.verificationMethod {IVerificationMethod} The verification
 *   method, such as a Multikey.
 * @returns {Promise<IVerifier>} The verifier.
 */
export async function createVerifier({
  verificationMethod
}: {
  verificationMethod: IVerificationMethod
}): Promise<IVerifier> {
  const key = await MldsaMultikey.from({ key: verificationMethod })
  return key.verifier()
}
