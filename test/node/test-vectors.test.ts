/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
import { readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'
import * as MldsaMultikey from '@interop/mldsa-multikey'
import type { MldsaAlgorithm } from '@interop/mldsa-multikey'
import { securityLoader } from '@interop/security-document-loader'
import { hex } from '@scure/base'
import { verifyDocument } from './helpers.js'
import * as testVectors from './test-vectors.js'

/**
 * Reads a JSON fixture from `test/fixtures/`.
 *
 * @param path {string} The path of the fixture, relative to `test/fixtures/`.
 * @returns {any} The parsed fixture.
 */
function readFixture(path: string): any {
  const url = new URL(`../fixtures/${path}`, import.meta.url)
  return JSON.parse(readFileSync(url, 'utf8'))
}

/**
 * Verifies a signed document against a public key that is served by a
 * dedicated document loader.
 *
 * @param options {object}
 * @param options.signedDocument {object} The signed document.
 * @param options.algorithm {MldsaAlgorithm} The key algorithm.
 * @param options.publicKeyMultibase {string} The public key of the signer.
 * @returns {Promise<any>} The verification result.
 */
async function verifyWithKey({
  signedDocument,
  algorithm,
  publicKeyMultibase
}: {
  signedDocument: any
  algorithm: MldsaAlgorithm
  publicKeyMultibase: string
}): Promise<any> {
  const controller = 'urn:example:test-vector-controller'
  const publicKey = {
    '@context': 'https://w3id.org/security/multikey/v1',
    type: 'Multikey',
    id: signedDocument.proof.verificationMethod,
    controller,
    publicKeyMultibase
  }
  const loader = securityLoader()
  loader.addStatic(publicKey.id, publicKey)
  loader.addStatic(controller, {
    '@context': [
      'https://www.w3.org/ns/did/v1',
      'https://w3id.org/security/multikey/v1'
    ],
    id: controller,
    assertionMethod: [publicKey]
  })
  return verifyDocument({
    signedDocument,
    algorithm,
    loader: loader.build()
  })
}

describe('test vectors', () => {
  it.each(testVectors.mldsaFixtures)(
    'should verify ML-DSA-44 (NIST Security Level $nistSecurityLevel) signed fixture',
    async ({ signedFixture }) => {
      const result = await verifyDocument({ signedDocument: signedFixture })

      expect(result.verified).toBe(true)
    }
  )

  // The signed credentials that the Quantum Resistant Cryptosuites
  // specification publishes. The verification method is a `did:key` that
  // holds the public key.
  it.each([
    { name: 'mldsa44-jcs-2024', algorithm: 'ML-DSA-44' as MldsaAlgorithm },
    { name: 'mldsa65-jcs-2024', algorithm: 'ML-DSA-65' as MldsaAlgorithm }
  ])(
    'should verify the specification $name vector',
    async ({ name, algorithm }) => {
      const signedDocument = readFixture(
        `vc-di-quantum-resistant/signed-${name}.json`
      )
      const { verificationMethod } = signedDocument.proof

      const result = await verifyWithKey({
        signedDocument,
        algorithm,
        publicKeyMultibase: verificationMethod.slice('did:key:'.length)
      })

      expect(signedDocument.proof.cryptosuite).toBe(name)
      expect(result.verified).toBe(true)
    }
  )

  // An mldsa87-jcs-2024 proof from the OpenVTC Rust implementation. The
  // fixture's proof value is re-encoded from base58btc to base64url.
  it('should verify the OpenVTC mldsa87-jcs-2024 fixture', async () => {
    const fixture = readFixture('openvtc/mldsa87-jcs-2024.json')
    const keyPair = await MldsaMultikey.generate({
      algorithm: 'ML-DSA-87',
      seed: hex.decode(fixture.seed_hex)
    })
    const { publicKeyMultibase } = await keyPair.export({ publicKey: true })
    const signedDocument = {
      ...fixture.document,
      proof: fixture.expected_proof
    }

    const result = await verifyWithKey({
      signedDocument,
      algorithm: 'ML-DSA-87',
      publicKeyMultibase: publicKeyMultibase!
    })

    expect(signedDocument.proof.proofValue[0]).toBe('u')
    expect(result.verified).toBe(true)
  })
})
