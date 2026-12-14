/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
import { createHash } from 'node:crypto'

/**
 * Hashes the UTF-8 encoding of a string with SHA-256. This is the Node.js
 * variant, which uses `node:crypto`.
 *
 * @param string {string} The string to hash.
 * @returns {Promise<Uint8Array>} The 32-byte digest.
 */
export async function sha256(string: string): Promise<Uint8Array> {
  return new Uint8Array(createHash('sha256').update(string).digest())
}
