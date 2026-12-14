/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
import { describe, it, expect, beforeAll } from 'vitest'
import type { IVerificationMethod } from '@interop/data-integrity-core'
import { DataIntegrityProof } from '@interop/data-integrity-proof'
import jsigs from '@interop/jsonld-signatures'
import * as MldsaMultikey from '@interop/mldsa-multikey'
import {
  createSignCryptosuite,
  createVerifyCryptosuite
} from '../../src/index.js'
import { documentLoader } from './documentLoader.js'
import { credential, mldsaMultikeyKeyPair } from './mock-data.js'

const {
  purposes: { AssertionProofPurpose }
} = jsigs as any

/**
 * Signs a document with the mock key pair and the sign cryptosuite.
 *
 * @param unsignedDocument {object} The document to sign, which is modified.
 * @returns {Promise<any>} The signed document.
 */
async function signDocument(unsignedDocument: object): Promise<any> {
  const keyPair = await MldsaMultikey.from({
    key: { ...mldsaMultikeyKeyPair }
  })
  const suite = new DataIntegrityProof({
    signer: keyPair.signer(),
    date: '2026-04-12T21:29:24Z',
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
async function verifyDocument(signedDocument: object): Promise<any> {
  return jsigs.verify(signedDocument, {
    suite: new DataIntegrityProof({ cryptosuite: createVerifyCryptosuite() }),
    purpose: new AssertionProofPurpose(),
    documentLoader
  })
}

describe('Mldsa44JcsCryptosuite', () => {
  describe('exports', () => {
    it('it should have proper exports', async () => {
      const signCryptosuite = createSignCryptosuite()
      expect(signCryptosuite).toBeDefined()
      expect(signCryptosuite.name).toBe('mldsa44-jcs-2024')
      expect(signCryptosuite.requiredAlgorithm).toEqual(['ML-DSA-44'])
      expect(signCryptosuite.canonize).toBeTypeOf('function')
      expect(signCryptosuite.createVerifyData).toBeTypeOf('function')
      const verifyCryptosuite = createVerifyCryptosuite()
      expect(verifyCryptosuite.createVerifier).toBeTypeOf('function')
      expect(verifyCryptosuite.createVerifyData).toBeTypeOf('function')
    })
  })

  describe('canonize()', () => {
    it('should canonize using JCS', async () => {
      const unsignedCredential = structuredClone(credential)
      const mldsa44JcsCryptosuite = createSignCryptosuite()

      let result
      let error
      try {
        result = await mldsa44JcsCryptosuite.canonize(unsignedCredential)
      } catch (err) {
        error = err
      }

      expect(error).toBeUndefined()
      expect(result).toBeDefined()
      const expectedResult =
        '{"@context":["https://www.w3.org/2018/credentials/v1",' +
        '{"AlumniCredential":"https://schema.org#AlumniCredential",' +
        '"alumniOf":"https://schema.org#alumniOf"},' +
        '"https://w3id.org/security/data-integrity/v2"],' +
        '"credentialSubject":{"alumniOf":"Example University",' +
        '"id":"https://example.edu/students/alice"},' +
        '"id":"http://example.edu/credentials/1872",' +
        '"issuanceDate":"2010-01-01T19:23:24Z",' +
        '"issuer":"https://example.edu/issuers/565049",' +
        '"type":["VerifiableCredential","AlumniCredential"]}'
      expect(result).toBe(expectedResult)
    })
  })

  describe('createVerifier()', () => {
    it('should create a verifier with ML-DSA Multikey', async () => {
      const mldsa44JcsCryptosuite = createVerifyCryptosuite()
      let verifier
      let error
      try {
        verifier = await mldsa44JcsCryptosuite.createVerifier({
          verificationMethod: mldsaMultikeyKeyPair as IVerificationMethod
        })
      } catch (err) {
        error = err
      }

      expect(error).toBeUndefined()
      expect(verifier).toBeDefined()
      expect(verifier?.algorithm).toBe('ML-DSA-44')
      expect(verifier?.id).toBe(mldsaMultikeyKeyPair.id)
      expect(verifier?.verify).toBeTypeOf('function')
    })

    it('should fail to create a verifier w/ unsupported key type', async () => {
      const mldsa44JcsCryptosuite = createVerifyCryptosuite()
      let verifier
      let error: any
      const keyPair = await MldsaMultikey.from({
        key: { ...mldsaMultikeyKeyPair }
      })
      keyPair.type = 'BadKeyType'
      try {
        verifier = await mldsa44JcsCryptosuite.createVerifier({
          verificationMethod: keyPair as any
        })
      } catch (err) {
        error = err
      }

      expect(error).toBeDefined()
      expect(verifier).toBeUndefined()
      expect(error.message).toContain('BadKeyType')
    })
  })

  describe('sign()', () => {
    it('should sign a document', async () => {
      const unsignedCredential = structuredClone(credential)

      await expect(signDocument(unsignedCredential)).resolves.toBeDefined()
    })

    it('should still sign even with undefined term as JCS does not check terms', async () => {
      const unsignedCredential: any = structuredClone(credential)
      unsignedCredential.undefinedTerm = 'foo'

      await expect(signDocument(unsignedCredential)).resolves.toBeDefined()
    })

    it(
      'should still sign even with relative type URL as JCS does not check ' +
        'relative type URL',
      async () => {
        const unsignedCredential = structuredClone(credential)
        unsignedCredential.type.push('UndefinedType')

        await expect(signDocument(unsignedCredential)).resolves.toBeDefined()
      }
    )

    it('should fail to sign with incorrect signer algorithm', async () => {
      const keyPair = await MldsaMultikey.from({
        key: { ...mldsaMultikeyKeyPair }
      })
      const date = '2026-04-12T21:29:24Z'
      const signer = keyPair.signer()
      signer.algorithm = 'wrong-algorithm'
      const mldsa44JcsCryptosuite = createSignCryptosuite()

      let error: any
      try {
        new DataIntegrityProof({
          signer,
          date,
          cryptosuite: mldsa44JcsCryptosuite
        })
      } catch (err) {
        error = err
      }

      const errorMessage =
        `The signer's algorithm "${signer.algorithm}" ` +
        `is not a supported algorithm for the cryptosuite. The supported ` +
        `algorithms are: ` +
        `"${mldsa44JcsCryptosuite.requiredAlgorithm.join(', ')}".`

      expect(error).toBeDefined()
      expect(error.message).toBe(errorMessage)
    })
  })

  describe('verify()', () => {
    let signedCredential: any

    beforeAll(async () => {
      signedCredential = await signDocument(structuredClone(credential))
    })

    it('should verify a document', async () => {
      const result = await verifyDocument(signedCredential)

      expect(result.verified).toBe(true)
    })

    it('should fail verification if "proofValue" is not string', async () => {
      const signedCredentialCopy = structuredClone(signedCredential)
      // intentionally modify proofValue type to not be string
      signedCredentialCopy.proof.proofValue = {}

      const result = await verifyDocument(signedCredentialCopy)

      const { error } = result.results[0]

      expect(result.verified).toBe(false)
      expect(error.name).toBe('TypeError')
    })

    it('should fail verification if "proofValue" is not given', async () => {
      const signedCredentialCopy = structuredClone(signedCredential)
      // intentionally modify proofValue to be undefined
      signedCredentialCopy.proof.proofValue = undefined

      const result = await verifyDocument(signedCredentialCopy)

      const { error } = result.results[0]

      expect(result.verified).toBe(false)
      expect(error.name).toBe('TypeError')
    })

    it('should fail verification if proofValue string does not start with "u"', async () => {
      const signedCredentialCopy = structuredClone(signedCredential)
      signedCredentialCopy.proof.proofValue = 'a'

      const result = await verifyDocument(signedCredentialCopy)

      const { errors } = result.error

      expect(result.verified).toBe(false)
      expect(errors[0].name).toBe('Error')
    })

    it('should fail verification if proof type is not DataIntegrityProof', async () => {
      const signedCredentialCopy = structuredClone(signedCredential)
      signedCredentialCopy.proof.type = 'InvalidSignature2100'

      const result = await verifyDocument(signedCredentialCopy)

      const { errors } = result.error

      expect(result.verified).toBe(false)
      expect(errors[0].name).toBe('NotFoundError')
    })
  })
})
