---
source: blearning/openu-cs/defensive-programming/11-tls-ssl-more-information/_index.md
---
## Used Files

- `.pem` – a container/encoding (“Privacy-Enhanced Mail”). It’s just Base64 with header/footer lines. A `.pem` can hold a certificate, a private key, a chain (multiple certs), or something else. The extension tells you little; the headers tell you what’s inside:
- `.key` – usually a private key (RSA/EC). Keep secret.
- `.crt` (or `.cer`) – a certificate: public key + identity + issuer + validity, typically X.509. Often PEM-encoded, sometimes DER.

  ```
  -----BEGIN CERTIFICATE-----      (an X.509 cert)
  -----BEGIN PRIVATE KEY-----       (a private key)
  -----BEGIN CERTIFICATE CHAIN----- (bundle)
  ```

Other common extensions you’ll see:

- `.csr` – Certificate Signing Request (you send this to a CA to get a cert).
- `.p12` / `.pfx` – PKCS#12 bundle (can contain key + cert + chain, password-protected).
- `.der` – binary (DER) encoding of a cert or key.

Third party libraries create certificate and key, they should be secure too so key won't be discoverable.

X.509 certificates and private keys are general-purpose public-key materials. They’re used in: TLS/SSL, Code signing, VPNs, Document signing (PDF), etc.

Typical TLS chain on disk:

- `server.key` – server’s private key.
- `server.crt` – server’s certificate (public key + name).
- `chain.pem` or `fullchain.pem` – intermediates up to a trusted root (root is usually on the client, not sent by the server).

## How Trust Works

- Server certificate is signed by a Certificate Authority (CA).
- The client verifies the CA’s digital signature on the server certificate using the CA’s public key from its trust store (root CA, or an intermediate chain up to a trusted root).
- If verification and hostname checks pass, the client trusts the server’s identity.
- During TLS, the server also proves possession of the matching private key (to prevent someone from just presenting a copied cert).
- A self-signed certificate is one where issuer == subject: the certificate is signed by its own private key (no external CA). Used by testing programs and private ecosystems.
- Usually server does not authenticate client because the server does not depend on the client, if it does then the client can have a certificate also.

## Minimal TLS handshake flow (simplified)

1. Client connects, receives server certificate (and chain).
2. Client validates: signature chain → trusted root, validity dates, and hostname/SAN matches.
3. Server proves it owns the private key corresponding to the cert’s public key (via key exchange/signature).
4. They derive symmetric session keys and switch to encrypted traffic.
