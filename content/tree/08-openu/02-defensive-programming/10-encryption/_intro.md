---
source: blearning/openu-cs/defensive-programming/10-encryption/_index.md
---
The process of transforming readable data (_plaintext_) into an unreadable format (_ciphertext_) using a mathematical algorithm and one or more keys.
Its purpose is to protect the confidentiality and integrity of information — ensuring that only authorized parties can access or understand it.

Encryption is broadly divided into two categories: Symmetric and Asymmetric encryption.

## Symmetric Encryption

### Definition

The same key is used for both encryption and decryption.
This means the sender and receiver must both possess the shared secret key beforehand.

Example algorithm - AES.

### Characteristics

- High performance: Fast and efficient, suitable for large amounts of data.
- Challenge: Securely distributing and managing the shared key.
- Best for: Encrypting bulk data, files, or network traffic once keys are established.

### Key Exchange

Since symmetric encryption requires both parties to share a secret key, a secure key exchange mechanism is needed.

Examples:

1. Diffie–Hellman (DH) - parties exchange keys, no other mechanism is required.
2. Using asymetric key - party A creates a symmetric key, sends it encrypted it using public key of party B.

## Asymmetric Encryption

### Definition

Asymmetric encryption uses a key pair:

- A public key (used to encrypt or verify)
- A private key (used to decrypt or sign)

The keys are mathematically related, but the private key cannot be derived from the public key.

Example algorithm - RSA.

### Characteristics

- Public key can be shared openly — private key must be kept secret.
- Slower than symmetric encryption due to heavy math operations.
- Often used to exchange symmetric keys or verify digital signatures, not encrypt large files directly.

### Applications

1. TLS/SSL (HTTPS) –
   Used during the handshake to:

   - Authenticate the server using a certificate.
   - Exchange a symmetric session key securely.
   - Optionally authenticate the client.

2. Digital Signatures –
   The sender signs a message with their private key, and anyone can verify it using the public key.

### How TLS Uses Both

TLS (used by HTTPS) combines both encryption types:

1. Uses asymmetric encryption (RSA or ECDH) for key exchange and authentication.
2. Then switches to symmetric encryption (AES or ChaCha20) for data transfer, since it’s faster.
