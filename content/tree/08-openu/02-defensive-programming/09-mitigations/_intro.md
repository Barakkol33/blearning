---
source: blearning/openu-cs/defensive-programming/09-mitigations/_index.md
---
## ASLR

Address Space Layout Randomization (ASLR) randomizes memory layout (stack, heap, libraries, executable base) so that attackers cannot predict addresses needed for many memory corruption exploits.

### Implementation

- How it works: OS kernel chooses randomized offsets when mapping libraries, heap, stack; combined with other mitigations (NX, DEP) it greatly raises the difficulty of code reuse attacks.
- How to disable it in linux (testing only; disabling in production is unsafe): `echo 0 | sudo tee /proc/sys/kernel/randomize_va_space`) (`echo 1` to enable).

## Analysis (static and dynamic)

Static analysis examines program code or binaries without executing them (linting, SAT/SMT-based checks, pattern matching).

Dynamic analysis inspects program behavior at runtime (fuzzing, instrumentation, debuggers, runtime monitoring). Both are analysis methods used to find defects and vulnerabilities.

### Implementation

- Static analysis
  - Tools: linters, type checkers, static analyzers, binary scanners.
  - Strengths: early detection, broad code coverage, no need to run untrusted code.
  - Weaknesses: false positives, limited visibility into runtime behavior and environment-specific bugs.
- Dynamic analysis
  - Tools: fuzzers, sanitizers (detect memory errors), debuggers, runtime profilers.
  - Example: using Valgrind to detect memory leaks and buffer overflows.
  - Strengths: finds bugs that manifest only at runtime (race conditions, memory corruption).
  - Weaknesses: requires workloads / inputs to exercise code paths; may miss rare paths.

### Virus Signature-Based Detection

Identifies threats by comparing files or data against a database of known malicious patterns, or "signatures". These signatures are unique identifiers, such as specific code sequences, generated from previously identified malware. When a file is scanned, the antivirus software checks for a match with a signature in its database; a successful match indicates a potential threat.

Helps to generally find viruses in a system, and prevent their execution.

## Sandbox

A sandbox is an isolated execution environment that restricts a program’s access to system resources (files, network, devices, other processes) to limit potential damage from buggy or malicious code.

### Implementation

- Techniques:
  - Process isolation: run code with constrained privileges (chroot, seccomp, capability drops, Windows Job Objects).
  - Split-process / internal-external architecture: separate sensitive operations into a small, privileged “core” process and run untrusted or high-risk logic in a less-privileged external process. Example: some VMs and language runtimes (and the user-mentioned PyPy approach) use out-of-process sandboxes for JIT'd code or foreign code execution.
  - Virtualization: full VMs isolate at the hardware/virtual hardware level — strong isolation but heavier weight.
  - Containers: lighter-weight isolation using kernel namespaces and cgroups; good for process isolation but share a kernel with the host (so kernel vulnerabilities matter).
  - Language runtime sandboxes: restricted interpreters that block specific syscalls or APIs.
- Use-cases:
  - Running browser tabs, plugin code, PDF rendering, online code judge systems, malware analysis labs.
- Tradeoffs:
  - Security vs. convenience: stricter sandboxes reduce functionality. Containers are easier to deploy; VMs provide stronger isolation.

## Control Flow Integrity (CFI)

Also called: control-flow enforcement technology (CET)

Control Flow Integrity enforces that a program’s runtime control-flow (which functions can call which other functions, and which return addresses are valid) follows a precomputed legitimate graph so that memory corruption can’t divert execution to arbitrary locations.

### Implementation

- Shadow stack:
  - A common CFI technique to protect returns: maintain a separate, protected stack of return addresses (the _shadow stack_) that cannot be corrupted by normal buffer-overflow writes. On function return, the runtime compares the actual return address with shadow stack entry; mismatch indicates an attack.
  - Implementation requires compiler support and runtime kernel features to protect the shadow stack memory (e.g., make it non-writable to normal code).
- Deployment:
  - Many modern compilers (clang, gcc) provide CFI options; OSes may also implement kernel-level support (e.g., Intel CET for shadow stack support).

## Code Obfuscation

Code obfuscation is transforming source or binary code to make it harder to analyze and understand while preserving functionality; primarily used to raise the difficulty/cost of reverse engineering.

### Implementation

- Techniques:
  - Identifier renaming, control-flow flattening, opaque predicates, junk instructions, string encryption, virtualization/translation (translate bytecode into a custom VM).
  - Binary-level obfuscation: packers, anti-debugging tricks, API-hiding.
- Use-cases:
  - Protecting IP, licensing checks, deterring casual reverse engineering.
- Drawbacks:
  - Not a replacement for strong security; determined attackers can deobfuscate. Obfuscation increases maintenance complexity and can introduce bugs or performance penalties.

## Vulnerability Indexes

Vulnerability indexes are structured systems used to categorize, prioritize, and compare vulnerabilities across software and time. They help in risk triage and remediation planning.

### Implementation

- Why they exist: to provide a common language for severity, exploitability, and impact so organizations can prioritize fixes and measure progress.
- Examples and components:
  - CVSS (Common Vulnerability Scoring System): numeric score (0–10) that encodes attack vector, complexity, privileges required, user interaction, impact on confidentiality/integrity/availability, and temporal/environmental modifiers.
  - CWE (Common Weakness Enumeration): taxonomy of types of software weaknesses (e.g., CWE-79 Cross-site Scripting, CWE-119 Buffer Overflow). Helps classify root cause and improve secure practices.

## Non-Executable Stack and Heap / Data Execution Prevention (DEP)

A non-executable (NX) stack/heap marks memory regions used for data (like stack or heap) as non-executable, preventing code injected into those regions from being executed directly.

### Implementation

- Mechanism:
  - The hardware-supported NX bit (or XD on Intel) marks memory pages as non-executable. The OS enforces this mapping via page table permissions.
- Effect:
  - Stops simple code-injection attacks where shellcode is placed on the stack/heap and then jumped to.
  - Attackers adapt with return-oriented programming (ROP) and other code-reuse techniques, so NX is necessary but not sufficient.

## SafeSEH

SafeSEH (Safe Structured Exception Handling) is a Windows-specific mitigation that restricts exception handler addresses to a validated list in the binary’s load-time table, preventing an attacker from using arbitrary exception handlers to gain control.

### Implementation

- Mechanism:
  - Windows PE executables can include a table of valid exception handlers. When an exception occurs, the OS checks that any handler used is in the table; if not, the handler is rejected.
- Notes:
  - SafeSEH historically applied to 32-bit Windows PE files and required cooperation at link-time. Newer mitigations and 64-bit Windows have different exception handling models and protections.
- Tradeoffs:
  - Helps block certain exploit primitives but must be used with other mitigations (ASLR, DEP, CFI).

## Function Pointer Obfuscation

Function pointer obfuscation hides or mangles function pointers at runtime so that an attacker who obtains memory cannot easily determine or overwrite the true target functions.

### Implementation

- Techniques:
  - XOR/encrypt function pointers when stored in memory and decrypt them on use.
  - Add per-process/per-instance randomization keys (pointer encoding).
  - Use indirection tables with integrity checks (hash-based validation).
- Tradeoffs:
  - Raises bar for attackers but must be done correctly (key management, protection of decoding routine).
  - Can be combined with CFI for stronger guarantees.

## Trusted Platform Module (TPM)

A Trusted Platform Module (TPM) is a hardware security module (a discrete chip or firmware module) that provides secure cryptographic functions and protected storage for keys, measurements, and attestation — designed to resist software-based attacks.

### Implementation

- Capabilities / APIs:
  - Random number generation: hardware entropy sources for cryptographic randomness.
  - Key generation & storage: create asymmetric keys inside the TPM and keep private keys non-exportable.
  - Digital signatures & encryption: TPM can sign or decrypt using keys that never leave the module.
  - Sealing: bind secrets to platform state (PCRs) so keys or secrets can only be unsealed when the system is in a known good state.
- Protection against side channels:
  - The TPM’s isolation reduces the risk that private keys are trivially read by software; however, TPMs can still be subject to sophisticated physical side-channel analysis (power, EM) if an attacker has physical access. TPMs reduce the attack surface for software-based side channels by not exporting sensitive key material.
- Practical uses:
  - Disk encryption key storage (e.g., BitLocker), secure boot chains, attestation for cloud VMs, measured launch of sensitive workloads.
- Security guarantee:
  - The promise is that private keys and certain operations happen inside a hardened module — the module enforces that sensitive material never leaves it in the clear.

---
