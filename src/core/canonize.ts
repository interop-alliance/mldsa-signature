/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
import canonicalize from 'canonicalize'

/**
 * Canonicalizes a JSON value with the JSON Canonicalization Scheme (JCS,
 * RFC 8785).
 *
 * @param input {unknown} The JSON value to canonicalize.
 * @returns {Promise<string>} The canonical JSON string.
 */
export async function canonize(input: unknown): Promise<string> {
  return canonicalize(input) as string
}
