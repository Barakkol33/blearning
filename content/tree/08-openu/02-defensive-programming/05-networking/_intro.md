---
source: blearning/openu-cs/defensive-programming/05-networking/_index.md
---
## DNS over UDP or TCP

- Default: DNS uses UDP (single datagram) because it’s fast and lightweight.

- When TCP is used:

  - If the response doesn’t fit in UDP (even with EDNS0) or the server sets TC=1 (Truncated), the client retries over TCP.
  - Zone transfers (AXFR/IXFR) always use TCP.

- Security angles:

  - UDP is easier to spoof and enables amplification attacks.
  - TCP is less spoof-friendly (3-way handshake) but heavier and stateful.

---
