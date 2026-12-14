/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
import type { IProofDescription } from '@interop/data-integrity-core'
import { sha256 } from '../core/sha256.js'
import { name } from './name.js'

/**
 * A function that canonicalizes a JSON value to a string.
 */
type CanonizeFn = (input: unknown) => Promise<string>

/**
 * A step that adjusts the proof options and the document before they are
 * canonicalized.
 */
type ModifyProofOptionsAndDocumentFn = (options: ProofAndDocument) => void

/**
 * The proof options and the document that they apply to.
 */
interface ProofAndDocument {
  proof: IProofDescription
  document: Record<string, unknown>
}

/**
 * Creates the bytes to sign or verify from a document and its proof options.
 */
export type CreateVerifyDataFn = (
  options: ProofAndDocument & {
    cryptosuite: { name?: string; canonize: CanonizeFn }
  }
) => Promise<Uint8Array>

/**
 * Builds a `createVerifyData` function around the given modification step.
 *
 * @param modifyProofOptionsAndDocument {ModifyProofOptionsAndDocumentFn} The
 *   step to run before canonicalization.
 * @returns {CreateVerifyDataFn} The `createVerifyData` function.
 */
export function createVerifyDataFn(
  modifyProofOptionsAndDocument: ModifyProofOptionsAndDocumentFn
): CreateVerifyDataFn {
  return async function ({ cryptosuite, document, proof }) {
    if (cryptosuite?.name !== name) {
      throw new TypeError(`"cryptosuite.name" must be "${name}".`)
    }
    modifyProofOptionsAndDocument({ proof, document })

    // `proofValue` must not be included in the proof options
    const { proofValue: _proofValue, ...proofOptions } = proof

    // await both jcs proof hash and jcs document hash
    const [proofHash, docHash] = await Promise.all([
      // canonize and hash proof
      cryptosuite.canonize(proofOptions).then(sha256),
      // canonize and hash document
      cryptosuite.canonize(document).then(sha256)
    ])

    // concatenate hash of jcs proof options and hash of jcs document
    return _concat(proofHash, docHash)
  }
}

/**
 * Checks, on verify, that the document's `@context` starts with the proof's
 * `@context`, then sets the document's `@context` to the proof's.
 *
 * @param options {object}
 * @param options.proof {IProofDescription} The proof options.
 * @param options.document {object} The secured document, which is modified.
 * @returns {void}
 */
export function modifyVerifyProofOptionsAndDocument({
  proof,
  document
}: ProofAndDocument): void {
  // 4) If proofOptions.@context exists:
  if (proof['@context']) {
    const proofContext = _toArray(proof['@context'])
    const docContext = _toArray(document['@context'])

    // 4.1) Check that the securedDocument.@context starts with all values
    // contained in the proofOptions.@context in the same order. Otherwise, set
    // verified to false and skip to the last step.
    for (let i = 0; i < proofContext.length; i++) {
      if (JSON.stringify(proofContext[i]) !== JSON.stringify(docContext[i])) {
        throw new Error('document.@context does not start with proof.@context')
      }
    }
    // 4.2) Set unsecuredDocument.@context equal to proofOptions.@context.
    document['@context'] = proof['@context']
  }
}

/**
 * Copies, on sign, the document's `@context` to the proof options.
 *
 * @param options {object}
 * @param options.proof {IProofDescription} The proof options, which are
 *   modified.
 * @param options.document {object} The unsecured document.
 * @returns {void}
 */
export function modifySignProofOptionsAndDocument({
  proof,
  document
}: ProofAndDocument): void {
  // 2) If unsecuredDocument.@context is present, set proof.@context to
  //    unsecuredDocument.@context.
  if (document['@context']) {
    proof['@context'] = document['@context'] as IProofDescription['@context']
  }
}

/**
 * Wraps a value in an array, unless it already is one.
 *
 * @param value {unknown} The value.
 * @returns {unknown[]} The value as an array.
 */
function _toArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [value]
}

/**
 * Concatenates two byte arrays.
 *
 * @param b1 {Uint8Array} The first byte array.
 * @param b2 {Uint8Array} The second byte array.
 * @returns {Uint8Array} The concatenated bytes.
 */
function _concat(b1: Uint8Array, b2: Uint8Array): Uint8Array {
  const rval = new Uint8Array(b1.length + b2.length)
  rval.set(b1, 0)
  rval.set(b2, b1.length)
  return rval
}
