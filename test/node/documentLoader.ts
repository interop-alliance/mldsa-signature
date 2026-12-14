/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
import { securityLoader } from '@interop/security-document-loader'
import type { IDocumentLoader } from '@interop/data-integrity-core/loader'
import { importKeyPair, suites } from './keys.js'
import { controllerDocMldsaMultikey } from './mock-data.js'

export const loader = securityLoader()

// one public key per cryptosuite, all under the same controller
const publicKeys = []
for (const { algorithm } of suites) {
  const keyPair = await importKeyPair(algorithm)
  const publicKey = await keyPair.export({
    publicKey: true,
    includeContext: true
  })
  publicKeys.push(publicKey)
  loader.addStatic(publicKey.id!, publicKey)
}
loader.addStatic(controllerDocMldsaMultikey.id, {
  ...controllerDocMldsaMultikey,
  assertionMethod: publicKeys
})

loader.addStatic('https://www.w3.org/ns/credentials/examples/v2', {
  '@context': {
    '@vocab': 'https://www.w3.org/ns/credentials/examples#'
  }
})

export const documentLoader: IDocumentLoader = loader.build()
