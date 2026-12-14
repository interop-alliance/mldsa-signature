/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
import { describe, it, expect, beforeAll } from 'vitest'
import type { IVerificationMethod } from '@interop/data-integrity-core'
import { DataIntegrityProof } from '@interop/data-integrity-proof'
import { createSignCryptosuite as createDefaultSignCryptosuite } from '../../src/index.js'
import { proofDate, signDocument, verifyDocument } from './helpers.js'
import { importKeyPair, suites } from './keys.js'
import { credential } from './mock-data.js'

describe('top-level exports', () => {
  it('should create the mldsa44-jcs-2024 cryptosuite', () => {
    expect(createDefaultSignCryptosuite().name).toBe('mldsa44-jcs-2024')
  })
})

describe.each(suites)('$cryptosuite.name', suite => {
  const { algorithm, cryptosuite, hashLength } = suite
  const { createSignCryptosuite, createVerifyCryptosuite } = cryptosuite

  describe('exports', () => {
    it('it should have proper exports', async () => {
      const signCryptosuite = createSignCryptosuite()
      expect(signCryptosuite).toBeDefined()
      expect(signCryptosuite.name).toBe(cryptosuite.name)
      expect(signCryptosuite.requiredAlgorithm).toEqual([algorithm])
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
      const mldsaJcsCryptosuite = createSignCryptosuite()

      const result = await mldsaJcsCryptosuite.canonize(unsignedCredential)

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

  describe('createVerifyData()', () => {
    it('should hash with the hash function of the cryptosuite', async () => {
      const signCryptosuite = createSignCryptosuite()

      const verifyData = await signCryptosuite.createVerifyData({
        cryptosuite: signCryptosuite,
        document: structuredClone(credential),
        proof: { type: 'DataIntegrityProof', cryptosuite: cryptosuite.name }
      })

      expect(verifyData.length).toBe(2 * hashLength)
    })

    it('should reject the name of another cryptosuite', async () => {
      const signCryptosuite = createSignCryptosuite()

      await expect(
        signCryptosuite.createVerifyData({
          cryptosuite: { ...signCryptosuite, name: 'eddsa-jcs-2022' },
          document: structuredClone(credential),
          proof: { type: 'DataIntegrityProof' }
        })
      ).rejects.toThrow(`"cryptosuite.name" must be "${cryptosuite.name}".`)
    })
  })

  describe('createVerifier()', () => {
    it('should create a verifier with ML-DSA Multikey', async () => {
      const mldsaJcsCryptosuite = createVerifyCryptosuite()
      const keyPair = await importKeyPair(algorithm)
      const verificationMethod = await keyPair.export({ publicKey: true })
      const verifier = await mldsaJcsCryptosuite.createVerifier({
        verificationMethod: verificationMethod as IVerificationMethod
      })

      expect(verifier.algorithm).toBe(algorithm)
      expect(verifier.id).toBe(keyPair.id)
      expect(verifier.verify).toBeTypeOf('function')
    })

    it('should fail to create a verifier w/ unsupported key type', async () => {
      const mldsaJcsCryptosuite = createVerifyCryptosuite()
      const keyPair = await importKeyPair(algorithm)
      const verificationMethod = {
        ...(await keyPair.export({ publicKey: true })),
        type: 'BadKeyType'
      }

      await expect(
        mldsaJcsCryptosuite.createVerifier({
          verificationMethod: verificationMethod as any
        })
      ).rejects.toThrow('BadKeyType')
    })
  })

  describe('sign()', () => {
    it('should sign a document', async () => {
      const unsignedCredential = structuredClone(credential)

      await expect(
        signDocument({ unsignedDocument: unsignedCredential, algorithm })
      ).resolves.toBeDefined()
    })

    it('should still sign even with undefined term as JCS does not check terms', async () => {
      const unsignedCredential: any = structuredClone(credential)
      unsignedCredential.undefinedTerm = 'foo'

      await expect(
        signDocument({ unsignedDocument: unsignedCredential, algorithm })
      ).resolves.toBeDefined()
    })

    it(
      'should still sign even with relative type URL as JCS does not check ' +
        'relative type URL',
      async () => {
        const unsignedCredential = structuredClone(credential)
        unsignedCredential.type.push('UndefinedType')

        await expect(
          signDocument({ unsignedDocument: unsignedCredential, algorithm })
        ).resolves.toBeDefined()
      }
    )

    it('should fail to sign with incorrect signer algorithm', async () => {
      const keyPair = await importKeyPair(algorithm)
      const signer = { ...keyPair.signer(), algorithm: 'wrong-algorithm' }
      const mldsaJcsCryptosuite = createSignCryptosuite()

      const errorMessage =
        `The signer's algorithm "${signer.algorithm}" ` +
        `is not a supported algorithm for the cryptosuite. The supported ` +
        `algorithms are: ` +
        `"${mldsaJcsCryptosuite.requiredAlgorithm.join(', ')}".`

      expect(
        () =>
          new DataIntegrityProof({
            signer,
            date: proofDate,
            cryptosuite: mldsaJcsCryptosuite
          })
      ).toThrow(new Error(errorMessage))
    })
  })

  describe('verify()', () => {
    let signedCredential: any

    beforeAll(async () => {
      signedCredential = await signDocument({
        unsignedDocument: structuredClone(credential),
        algorithm
      })
    })

    it('should verify a document', async () => {
      const result = await verifyDocument({
        signedDocument: signedCredential,
        algorithm
      })

      expect(result.verified).toBe(true)
      expect(signedCredential.proof.cryptosuite).toBe(cryptosuite.name)
      expect(signedCredential.proof.proofValue[0]).toBe('u')
    })

    it('should fail verification with the key of another algorithm', async () => {
      const otherAlgorithm = suites.find(
        entry => entry.algorithm !== algorithm
      )!.algorithm
      const signedCredentialCopy = structuredClone(signedCredential)
      const otherKeyPair = await importKeyPair(otherAlgorithm)
      signedCredentialCopy.proof.verificationMethod = otherKeyPair.id

      const result = await verifyDocument({
        signedDocument: signedCredentialCopy,
        algorithm
      })

      expect(result.verified).toBe(false)
    })

    it('should fail verification if the document is modified', async () => {
      const signedCredentialCopy = structuredClone(signedCredential)
      signedCredentialCopy.credentialSubject.alumniOf = 'Other University'

      const result = await verifyDocument({
        signedDocument: signedCredentialCopy,
        algorithm
      })

      expect(result.verified).toBe(false)
    })

    it('should fail verification if "proofValue" is not string', async () => {
      const signedCredentialCopy = structuredClone(signedCredential)
      // intentionally modify proofValue type to not be string
      signedCredentialCopy.proof.proofValue = {}

      const result = await verifyDocument({
        signedDocument: signedCredentialCopy,
        algorithm
      })

      const { error } = result.results[0]

      expect(result.verified).toBe(false)
      expect(error.name).toBe('TypeError')
    })

    it('should fail verification if "proofValue" is not given', async () => {
      const signedCredentialCopy = structuredClone(signedCredential)
      // intentionally modify proofValue to be undefined
      signedCredentialCopy.proof.proofValue = undefined

      const result = await verifyDocument({
        signedDocument: signedCredentialCopy,
        algorithm
      })

      const { error } = result.results[0]

      expect(result.verified).toBe(false)
      expect(error.name).toBe('TypeError')
    })

    it('should fail verification if proofValue string does not start with "u"', async () => {
      const signedCredentialCopy = structuredClone(signedCredential)
      signedCredentialCopy.proof.proofValue = 'a'

      const result = await verifyDocument({
        signedDocument: signedCredentialCopy,
        algorithm
      })

      const { errors } = result.error

      expect(result.verified).toBe(false)
      expect(errors[0].name).toBe('Error')
    })

    it('should fail verification if proof type is not DataIntegrityProof', async () => {
      const signedCredentialCopy = structuredClone(signedCredential)
      signedCredentialCopy.proof.type = 'InvalidSignature2100'

      const result = await verifyDocument({
        signedDocument: signedCredentialCopy,
        algorithm
      })

      const { errors } = result.error

      expect(result.verified).toBe(false)
      expect(errors[0].name).toBe('NotFoundError')
    })
  })
})
