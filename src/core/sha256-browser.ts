/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
/**
 * Hashes the UTF-8 encoding of a string with SHA-256. This is the browser
 * variant, which uses WebCrypto.
 *
 * @param string {string} The string to hash.
 * @returns {Promise<Uint8Array>} The 32-byte digest.
 */
export async function sha256(string: string): Promise<Uint8Array> {
  const bytes = new TextEncoder().encode(string)
  return new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', bytes))
}
