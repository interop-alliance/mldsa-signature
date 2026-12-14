# ML-DSA Data Integrity Cryptosuite _(@interop/mldsa-signature)_

[![CI](https://github.com/interop-alliance/mldsa-signature/actions/workflows/ci.yml/badge.svg)](https://github.com/interop-alliance/mldsa-signature/actions/workflows/ci.yml)
[![NPM Version](https://img.shields.io/npm/v/@interop/mldsa-signature.svg)](https://npm.im/@interop/mldsa-signature)

> ML-DSA JCS 2024 Data Integrity Cryptosuites for use with jsonld-signatures.

## Table of Contents

- [Background](#background)
- [Security](#security)
- [Install](#install)
- [Usage](#usage)
- [Contribute](#contribute)
- [Commercial Support](#commercial-support)
- [License](#license)

## Background

For use with
[`@interop/jsonld-signatures`](https://github.com/interop-alliance/jsonld-signatures)
v11.0 and above, and
[`@interop/data-integrity-proof`](https://github.com/interop-alliance/data-integrity-proof).

This package provides three cryptosuites. Keys come from
[`@interop/mldsa-multikey`](https://github.com/interop-alliance/mldsa-multikey).

| Cryptosuite        | Key algorithm | NIST security category | Hash    |
| ------------------ | ------------- | ---------------------- | ------- |
| `mldsa44-jcs-2024` | ML-DSA-44     | 2                      | SHA-256 |
| `mldsa65-jcs-2024` | ML-DSA-65     | 3                      | SHA-384 |
| `mldsa87-jcs-2024` | ML-DSA-87     | 5                      | SHA-512 |

The `mldsa87-jcs-2024` cryptosuite is not yet part of the Quantum Resistant
Cryptosuites specification. It follows the pattern of the other two, and may
change when the specification defines it.

All three encode `proofValue` as multibase base64url without padding (the `u`
header).

These cryptosuites use the JSON Canonicalization Scheme (JCS) instead of RDF
Dataset Canonicalization (RDFC). As a result, documents are signed as JSON
objects rather than as normalized RDF n-quads, which means undefined terms and
relative type URLs are not rejected during signing.

See also related specs:

- [Verifiable Credential Data Integrity](https://www.w3.org/TR/vc-data-integrity-1.1/)
- [Quantum Resistant Cryptosuites](https://www.w3.org/TR/vc-di-quantum-resistant-1.0/)

### Differences from upstream

This library is a fork of
[`@digitalbazaar/mldsa44-jcs-2024-cryptosuite`](https://github.com/digitalbazaar/mldsa44-jcs-2024-cryptosuite)
`1.0.0`. It differs from upstream in these ways:

- Renamed to `@interop/mldsa-signature`.
- Converted to TypeScript, and publishes type declarations.
- Uses `@interop/mldsa-multikey` as the key library. Secret key seeds are
  serialized as `secretSeedMultibase`.
- Adds the `mldsa65-jcs-2024` and `mldsa87-jcs-2024` cryptosuites.
- Adds one subpath export per cryptosuite, such as
  `@interop/mldsa-signature/mldsa44-jcs-2024`.
- Requires Node.js 24 or later.

## Security

As with any cryptographic implementation, the security of this library depends
on correct key management. Secret keys must be protected and never transmitted
or stored in plaintext. ML-DSA-44, ML-DSA-65 and ML-DSA-87 provide NIST security
categories 2, 3 and 5 of post-quantum security.

Note that JCS canonicalization does not validate JSON-LD terms or relative URLs
before signing. Implementers who require strict JSON-LD validation should use
the `mldsa44-rdfc-2024-cryptosuite` instead.

## Install

This software requires Node.js 24 or later, and supports maintained recent
versions of browsers. This package is ESM-only. Updates may remove support for
older unmaintained platform versions. Please use dependency version lock files
and testing to ensure compatibility with this software.

To install from NPM:

https://www.npmjs.com/package/@interop/mldsa-signature

```sh
npm install @interop/mldsa-signature
```

To install locally (for development):

```sh
git clone https://github.com/interop-alliance/mldsa-signature.git
cd mldsa-signature
pnpm install
pnpm exec playwright install chromium
pnpm test
```

## Usage

The following code snippet provides a complete example of digitally signing a
verifiable credential using this library:

```javascript
import * as MldsaMultikey from '@interop/mldsa-multikey'
import { DataIntegrityProof } from '@interop/data-integrity-proof'
import { createSignCryptosuite } from '@interop/mldsa-signature'
import jsigs from '@interop/jsonld-signatures'
const {
  purposes: { AssertionProofPurpose }
} = jsigs

// create the unsigned credential
const unsignedCredential = {
  '@context': [
    'https://www.w3.org/ns/credentials/v2',
    'https://www.w3.org/ns/credentials/examples/v2'
  ],
  id: 'http://university.example/credentials/58473',
  type: ['VerifiableCredential', 'ExampleAlumniCredential'],
  issuer: 'did:example:2g55q912ec3476eba2l9812ecbfe',
  validFrom: '2010-01-01T00:00:00Z',
  credentialSubject: {
    id: 'did:example:ebfeb1f712ebc6f1c276e12ec21',
    alumniOf: {
      id: 'did:example:c276e12ec21ebfeb1f712ebc6f1',
      name: 'Example University'
    }
  }
}

// create the keypair to use when signing
const controller = 'https://example.edu/issuers/565049'
const keyPair = await MldsaMultikey.from({
  key: {
    '@context': 'https://w3id.org/security/multikey/v1',
    id: 'https://example.edu/issuers/565049#zQmawLbWnRPXEYtgjsXW3QCuvkLeSTB6egTNe4B58oiFMTN',
    type: 'Multikey',
    controller: 'https://example.edu/issuers/565049',
    publicKeyMultibase:
      'ukCTVqTw8MmpCy0cyg_gdrrCc1SihRFInzHHRdpD7OuE2GoteuGqkLvNzZBIrhB39aC' +
      'GKkgpJFA9TECV-KbdbTsxDVhNzrCep-S9fKmJSh3ZoigoY7FUsuHDTt2qVZBk_RZZDF' +
      '735dG8F_whpxorHHalgXl5BGI7tKxyQ05vKRwX1T_DSIaRyVKvRNij8AQZZS46J6Ay2W' +
      'hyptlolNs9bjPG2RpN_fnwwX-AmpM_J2JLbLZsKqF9gJmNXu7iDti7AtC-OEZudLzMpR' +
      'BMd9cO_nTGvi4_I0F8r2jl8Hv-7d3cUVaqCv9XfkkiJZxuGcztrZbyiTeZ1PJ67TbmraM' +
      'Et6otg6JM5HWqcLsgAHd47aap9XiGbGeODPU0BEmRWb5zPc-EuMHu1KasuF9LsBgIgx3I' +
      'TiDZGN8K3JPo3Xnfbwyzi8atmXW6isS4r44pkTS3elkM8a-18Jao-7fba9o9KQAQDacKHp' +
      'DCa3EPtFv_0Pu8PMYiG36eXUSjpspmEEMcFjGzFZz3Oz1-xETpKiTQpr4g2Z1kbj8XSn7' +
      'QmVaoxsrxNeLEKyUigFR5kF-92BwGiPDbhHA2m58x4wMZcY1A557y4hkUpTVbToxJ40w_' +
      'pqYcBP_y2wnTjKdgBEtnRdbgQHQJDwOUYAgG2xIb3zgIEBoizrjl7wyfP4Wqrb0mxI3So' +
      'Hvb1eSolckMTLKnCk76KHsgMca2pm-Mamleot1AG3tAjnTtWHt9PFy24C-fd6_JzDa-P6U' +
      'czhoBFoMQLWmflzrDBTq4c3GwcqW-aCSSax4cvg0hUEc_vyNeV8EPg401SFDeJ71MrY17KH' +
      'jMMnnBgQ_q50CzSSfm9klwhlC_hGX6afN2nOI4JVl56mA689hqstQC6YRLrgdCMoukgHPo' +
      'cX06rce9WFDWP2aj3mIxUh7krSsCbtb56TZPTb9Rh1GkgDkWmljQKY6tKxKNoiFJLBxii9' +
      'lNAGT3rwDAp1Bl303MubANGx88zNqpO25hkFMLwwO4YnNOCGYiyN57F4ZzmOknRtJxMMZ0F' +
      'CsMDhTfoig4UvvPEku48gVY90kcNAlqWL9RwDfOL6baKcERVcgDtzUmEbDjMBDDKYLf6DA6' +
      'tA6Wb1u9_I1V9KxTw-v-4LohUUU8b1ZyaqQ5n7zv9iYqgY5NTZFNcz0CPHQHlXzlolSCNJ' +
      'xMHDLqbS9Q6iivTbNonc-_jdYiiMViDW6l5371NCYrnBnWawnnBur5DBEdDFmF6I34wCrNba' +
      'OIZfRIpoJemm0X2F_edX6ZONBHt2LtWsvKP-ovE72s_-gM7u2XePl9TjgCEuTJqO-Ixok1m' +
      'CqXLP3fHR72hXcSKmST95AQIYwcfPK0b4kbk6N6o6X3HP6Ut2b3HudP71o5YzTwKnugXqw6' +
      'WXjx6gC2Ctrpn3O01nS-9u8PJQzKyaVn6A4rgFq08Jj0DR0YjV5lakYvYSaI3Fz-Nzzot9J' +
      'gCPXrOBzqRxkuEjdap0lnOinPSjozYKLZsX_Q0S2jUGbTcF5B0YOxowwIbdauT0wZ3L3RL5' +
      'FEzc0rtU63p_6ZxB_MXSnxJsBOv0ONdSNlxmJrSXQRDZHtiB0UKKPHtCucOKf4cYtHnH1SL' +
      'Txpq854WI1MXtHZbCMCSbyDJBKCaV0fRk7OnIu1KyqfplQ5vbCsf54440GL_Gv-0vtfjiIZq' +
      'IAtFC6a3BBEyyjshczqP7rTTuy3pJzKtsCenrrPi_lhgzi-8ww1gEQGBIkHoogoPRArPZGGh1mo7',
    secretSeedMultibase: 'umiYgr1lhXtNROU7_wgoyaVc3nqkO5pF78hBBLrwoZBdLbQ'
  }
})

// export public key and add to document loader
const publicKey = await keyPair.export({
  publicKey: true,
  includeContext: true
})
addDocumentToLoader({ url: publicKey.id, document: publicKey })

// create key's controller document
const controllerDoc = {
  '@context': [
    'https://www.w3.org/ns/did/v1',
    'https://w3id.org/security/multikey/v1'
  ],
  id: controller,
  assertionMethod: [publicKey]
}
addDocumentToLoader({ url: controllerDoc.id, document: controllerDoc })

// create suite
const suite = new DataIntegrityProof({
  signer: keyPair.signer(),
  cryptosuite: createSignCryptosuite()
})

// create signed credential
const signedCredential = await jsigs.sign(unsignedCredential, {
  suite,
  purpose: new AssertionProofPurpose(),
  documentLoader
})
```

This results in the following signed VC:

```json
{
  "@context": [
    "https://www.w3.org/ns/credentials/v2",
    "https://www.w3.org/ns/credentials/examples/v2"
  ],
  "id": "http://university.example/credentials/58473",
  "type": ["VerifiableCredential", "ExampleAlumniCredential"],
  "issuer": "did:example:2g55q912ec3476eba2l9812ecbfe",
  "validFrom": "2010-01-01T00:00:00Z",
  "credentialSubject": {
    "id": "did:example:ebfeb1f712ebc6f1c276e12ec21",
    "alumniOf": {
      "id": "did:example:c276e12ec21ebfeb1f712ebc6f1",
      "name": "Example University"
    }
  },
  "proof": {
    "type": "DataIntegrityProof",
    "created": "2023-03-01T21:29:24Z",
    "verificationMethod": "https://example.edu/issuers/565049#zQmawLbWnRPXEYtgjsXW3QCuvkLeSTB6egTNe4B58oiFMTN",
    "cryptosuite": "mldsa44-jcs-2024",
    "proofPurpose": "assertionMethod",
    "@context": [
      "https://www.w3.org/ns/credentials/v2",
      "https://www.w3.org/ns/credentials/examples/v2"
    ],
    "proofValue": "u..."
  }
}
```

To verify, pass the verify cryptosuite to `DataIntegrityProof`:

```javascript
import { createVerifyCryptosuite } from '@interop/mldsa-signature'

const result = await jsigs.verify(signedCredential, {
  suite: new DataIntegrityProof({ cryptosuite: createVerifyCryptosuite() }),
  purpose: new AssertionProofPurpose(),
  documentLoader
})
// result.verified === true
```

### Choosing a cryptosuite

The top-level `createSignCryptosuite()` and `createVerifyCryptosuite()` create
the `mldsa44-jcs-2024` cryptosuite. Each cryptosuite also has its own export,
with the same two functions:

```javascript
import { mldsa65Jcs2024 } from '@interop/mldsa-signature'
// or, as a subpath import:
// import { createSignCryptosuite } from '@interop/mldsa-signature/mldsa65-jcs-2024'

const keyPair = await MldsaMultikey.generate({
  algorithm: 'ML-DSA-65',
  controller,
  id: `${controller}#key-1`
})

const suite = new DataIntegrityProof({
  signer: keyPair.signer(),
  cryptosuite: mldsa65Jcs2024.createSignCryptosuite()
})
```

The exports are `mldsa44Jcs2024`, `mldsa65Jcs2024` and `mldsa87Jcs2024`. The key
algorithm must match the cryptosuite.

## Contribute

See [the contribute file](CONTRIBUTING.md)!

PRs accepted.

If editing the Readme, please conform to the
[standard-readme](https://github.com/RichardLitt/standard-readme) specification.

## Commercial Support

Commercial support for this library is available upon request from Digital
Bazaar: support@digitalbazaar.com

## License

[New BSD License (3-clause)](LICENSE) © 2026 Digital Bazaar
