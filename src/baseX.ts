/*!
 * Copyright (c) 2023-2026 Digital Bazaar, Inc.
 */
import { base64urlnopad } from '@scure/base'

/**
 * The unpadded base64url encoding (RFC 4648), as used by the multibase `u`
 * header.
 */
export const base64url = base64urlnopad
