/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
import { describe, it, expect } from 'vitest'
import { DataIntegrityProof } from '@interop/data-integrity-proof'
import jsigs from '@interop/jsonld-signatures'
import { createVerifyCryptosuite } from '../../src/index.js'
import { documentLoader } from './documentLoader.js'
import * as testVectors from './test-vectors.js'

const {
  purposes: { AssertionProofPurpose }
} = jsigs as any

describe('test vectors', () => {
  it.each(testVectors.mldsaFixtures)(
    'should verify ML-DSA-44 (NIST Security Level $nistSecurityLevel) signed fixture',
    async ({ signedFixture }) => {
      const result = await jsigs.verify(signedFixture, {
        suite: new DataIntegrityProof({
          cryptosuite: createVerifyCryptosuite()
        }),
        purpose: new AssertionProofPurpose(),
        documentLoader
      })

      expect(result.verified).toBe(true)
    }
  )
})
