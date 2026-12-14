/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
import { securityLoader } from '@interop/security-document-loader'
import type { IDocumentLoader } from '@interop/data-integrity-core/loader'
import {
  controllerDocMldsaMultikey,
  mldsaMultikeyKeyPair,
  mockPublicMldsaMultikey
} from './mock-data.js'

export const loader = securityLoader()

loader.addStatic(mldsaMultikeyKeyPair.controller, controllerDocMldsaMultikey)
loader.addStatic(mockPublicMldsaMultikey.id, mockPublicMldsaMultikey)

loader.addStatic('https://www.w3.org/ns/credentials/examples/v2', {
  '@context': {
    '@vocab': 'https://www.w3.org/ns/credentials/examples#'
  }
})

export const documentLoader: IDocumentLoader = loader.build()
