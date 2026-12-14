# Test fixtures

Signed documents from other implementations. The tests verify them to check
interoperability.

- `vc-di-quantum-resistant/` -- test vectors published by the
  [Quantum Resistant Cryptosuites](https://github.com/w3c/vc-di-quantum-resistant)
  specification, copied unchanged from its `testVectors/` directory.
- `openvtc/mldsa87-jcs-2024.json` -- a fixture of the OpenVTC Rust
  implementation (`affinidi-data-integrity`). Its `proofValue` is re-encoded
  from base58btc to base64url. The signature bytes are unchanged.
