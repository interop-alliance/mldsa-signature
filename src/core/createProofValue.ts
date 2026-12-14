/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
import type { ISigner } from '@interop/data-integrity-core'
import { base64urlnopad } from '@scure/base'

/**
 * Signs the verify data and encodes the signature as a multibase base64url
 * string.
 *
 * @param options {object}
 * @param options.verifyData {Uint8Array} The bytes to sign.
 * @param options.dataIntegrityProof {object} The proof container, which holds
 *   the signer.
 * @returns {Promise<string>} The proof value.
 */
export async function createProofValue({
  verifyData,
  dataIntegrityProof
}: {
  verifyData: Uint8Array
  dataIntegrityProof: { signer: ISigner }
}): Promise<string> {
  const { signer } = dataIntegrityProof
  const signatureBytes = await signer.sign({ data: verifyData })
  return 'u' + base64urlnopad.encode(signatureBytes)
}
