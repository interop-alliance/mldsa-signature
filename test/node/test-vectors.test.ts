/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
import { describe, it, expect } from 'vitest'
import { verifyDocument } from './helpers.js'
import * as testVectors from './test-vectors.js'

describe('test vectors', () => {
  it.each(testVectors.mldsaFixtures)(
    'should verify ML-DSA-44 (NIST Security Level $nistSecurityLevel) signed fixture',
    async ({ signedFixture }) => {
      const result = await verifyDocument(signedFixture)

      expect(result.verified).toBe(true)
    }
  )
})
