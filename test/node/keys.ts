/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
/**
 * The cryptosuites under test and the mock key pair for each one. This file
 * must not import Vitest, since the browser harness loads it.
 */
import * as MldsaMultikey from '@interop/mldsa-multikey'
import type { MldsaAlgorithm, MldsaKeyPair } from '@interop/mldsa-multikey'
import {
  mldsa44Jcs2024,
  mldsa65Jcs2024,
  mldsa87Jcs2024
} from '../../src/index.js'
import { controller, mldsaMultikeyKeyPair } from './mock-data.js'

/**
 * The cryptosuites under test, with the key algorithm that each one requires
 * and the length, in bytes, of the hash that each one uses.
 */
export const suites = [
  {
    algorithm: 'ML-DSA-44' as MldsaAlgorithm,
    cryptosuite: mldsa44Jcs2024,
    hashLength: 32
  },
  {
    algorithm: 'ML-DSA-65' as MldsaAlgorithm,
    cryptosuite: mldsa65Jcs2024,
    hashLength: 48
  },
  {
    algorithm: 'ML-DSA-87' as MldsaAlgorithm,
    cryptosuite: mldsa87Jcs2024,
    hashLength: 64
  }
]

/**
 * The fixed seed of the ML-DSA-65 and ML-DSA-87 mock key pairs.
 */
const mockSeed = new Uint8Array(32).fill(7)

/**
 * Creates a fresh copy of the mock key pair for an algorithm.
 *
 * @param [algorithm] {MldsaAlgorithm} The key algorithm.
 * @returns {Promise<MldsaKeyPair>} The key pair.
 */
export async function importKeyPair(
  algorithm: MldsaAlgorithm = 'ML-DSA-44'
): Promise<MldsaKeyPair> {
  if (algorithm === 'ML-DSA-44') {
    return MldsaMultikey.from({ key: { ...mldsaMultikeyKeyPair } })
  }
  return MldsaMultikey.generate({
    algorithm,
    seed: mockSeed,
    controller,
    id: `${controller}#${algorithm}`
  })
}
