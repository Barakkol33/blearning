---
source: blearning/openu-cs/defensive-programming/08-security/_index.md
---
## Definitions

- Bug - A _bug_ is an unintended flaw or error in software that causes it to behave incorrectly.
- Vulnerability - A _vulnerability_ is a weakness in software or a system that can be exploited to cause unintended behavior — often leading to unauthorized access, data leaks, or service disruption.
- Exploiting - _Exploiting_ (or _an exploit_) is the act or method of taking advantage of a vulnerability to achieve a malicious goal — such as executing arbitrary code or escalating privileges.
- Mitigation - _Mitigation_ refers to techniques or controls that reduce the risk or impact of a vulnerability or attack.
- Security - _Security_ in a system context means the protection of information and operations against unauthorized access, use, modification, or destruction.
- Reliability - _Reliability_ means the system consistently performs its intended functions under expected conditions.
- Privacy - _Privacy_ is about protecting personal or sensitive information from being disclosed without consent.
- Run-Time Environment - A _runtime environment_ is the context in which a program executes — including the system libraries, memory layout, permissions, and interpreter or virtual machine.
- Sandbox - A _sandbox_ is an isolated environment for running code safely, so it can’t affect the rest of the system.
- Threat tree - summary of known attack paths (similar to user stories) and mitigations for them.
- Component threats - derived from individual components.
  System threats - derived from the host environment or the design / connection of components to one another (DoS, Side channel, )
- System mitigations - general security best practices and ideas (anti-viruses, sandbox...)
  Specific mitigations - protect against specific scenarios and attacks.
- CISO - Chief Information Security Officer - responsible for entire security of a company.

## Principals

- Minimum principal - give every module minimum permissions.
- Validation principal - validate length, type, content.
- Modularity - if one module is compromized, the rest are secure.
- Continuous updates - to close bugs and vulnerabilities.
- Layering - using multiple strategies and mitigations reduces the probability of successful exploitation.

## Attacks

Attack types (arbitrary partition):

- Brute force
- Privilege Escalation
- Buffer overflow
- Man in the middle (MITM)
- Code Injection
- Denial of service (DOS)

## Brute-Force Attacks

Systematic guessing of secrets (passwords, keys, tokens). Variants differ by source of guesses and where they’re applied.

### Examples

- Online brute force (against a live service):

  - Password spraying: Try one common password across many accounts to avoid lockouts.
  - Credential stuffing: Use leaked email:password combos against other sites.

- Offline cracking (against stolen hashes or encrypted blobs) - Dictionary or rule-based to break hashes (NTLM, SHA-1, etc.).

- API token / short link guessing if identifiers have low entropy (small amount of possible options).

Why attackers succeed: Weak passwords, password reuse, poor rate limiting, informative error messages (account enumeration), fast/unsalted hashes, no MFA.

### Mitigations

- Strong authentication:

  - Multi Factor Authentication, ideally phishing-resistant.
  - If passwords remain: enforce length + complexity that resists guessing (passphrases), no reuse, check new passwords against breached lists.

- Rate controls:

  - Progressive delays, per-IP/ASN/app-token rate limiting, SYN/connection limits at edge.
  - Lockout / step-up after few failures (but protect from trivial DoS by using cooldowns, CAPTCHA, or risk-based auth).

- Detection & response:

  - Credential-stuffing signatures (odd user-agents, high failure rates, replay patterns).
  - Impossible travel, device fingerprint, IP reputation, velocity rules, alerting.

- Good password storage (for offline risk):

  - Use Argon2id (preferred) or bcrypt/scrypt with strong parameters; unique salt per hash; add pepper at the app tier if suitable.

- Protocol & UX hardening:

  - Generic failure messages (avoid account enumeration).
  - Enforce HTTPS/HSTS; protect login endpoints with WAF/bot defenses; throttle OTP attempts; bind OTP to device/time window.
  - Don't let the system give feedback on correct/incorrect input. 
  - Create many possible combinations or delay between attempts.

## Privilege Escalation
Users and groups can be given very little permissions to resources by default. An attacker's purpose is to gain more - privilege escalation.

Is bug: No

### Examples 

- Hacking into database to get users credentials.
- Vertical - gain more permissions (i.e admin).
  Horizontal - gain permissions to other users with same permissions.

### Mitigations

- Least Privilege: Grant users and applications only the minimum permissions necessary.
- Strong Authentication: Enforce strong password policies and multi-factor authentication.

## Buffer Overflow

Writing past array bounds.

Is bug: Yes

### Examples

- `scanf()` to a local buffer variable without boundary, and then write a different return address on the stack.
- When entering a username, write a long answer so that the password field will be overriden.
- Writing into the vtable of an object so the actual called function will be different.

### Mitigations

- Use `strncpy`, `memcpy_s` in C/Cpp or safe containers like `std::string`.
- Enable stack canaries - puts a constant between local variables and return address - recognizes if it was overriden.
- Enable ASLR - puts functions and objects in different locations in memory each run.

## Man-in-the-Middle (MITM)

An attacker secretly interposes between two parties and reads/changes traffic while making each side believe they’re talking directly to the other.

### Examples

- Rogue Wi-Fi / Evil Twin: Attacker creates a hotspot named like a real one; victims connect and all traffic is proxied/sniffed.
- ARP spoofing (LAN): Poisoning ARP tables so victims send traffic to the attacker’s MAC; attacker forwards to the real gateway.
- DNS spoofing/hijack: Tamper with DNS answers so victims go to attacker-controlled servers.

### Mitigations

- End-to-end encryption: Always use TLS (HTTPS, SMTPS, IMAPS). Prefer HSTS, TLS 1.2+, strong ciphers.
- Certificate validation: distrust unknown CAs, watch for cert warnings.
- Secure DNS: DNS over TLS/HTTPS to a trusted resolver; DNSSEC validation (validates DNS data itself).
- Wi-Fi: WPA2-Enterprise/WPA3, disable open SSIDs, use per-user creds or EAP-TLS.

## Side-Channel Attacks

Leaking info via third-party modules and systems.

Is bug: No

### Examples

- Use clock to control random number generation.
- Use power consumption to understand how many characters of a password are correct.
- Attack host system or network and gain control of private key.

### Mitigations

- Use constant-time cryptographic operations (i.e run action on all bytes, no matter how many are correct).
- Add random wait time for validation processes. 
- Isolate sensitive code (TPM, hardware modules).

## Denial of Service (DoS)

Flooding server with requests.

Is bug: No, but some implemenations are more vulnerable than others.

### Mitigations

- Rate limiting.
- Circuit breakers - if flooded with requests, do not pass some of them on so the system will not overflow.
- Create scalable code - does not require more resources if getting a lot of requests (e.g. `select`, reactor pattern).

## Remote Code Execution (RCE)

Unsafely executing user-supplied code.

Is bug: Yes

### Examples

- Dynamic code execution
  - `compile()` used to compile code, can be executed with `exec(code, globals(), locals())`.
  - `eval(code)` - runs code directly
  - They run arbitrary code, dangerous because of potential malicious code injection (i.e using `command1 ; command2`).
  - Example: `eval("__import__('os').system('rm -rf /')")`
- `input()` - in python 2 it gets user input and is interpreted as code.
  If a variable `password = 123` exists and the user inputs `password` then the return value will be `123`. `raw_input()` should be used in python 2.
- Pickle module - serializes code, dangerous because an attacker can run code on target (deserilizer) machine
- Dynamic import: `import importlib; module = importlib.import_module('socket')`

### Mitigations

- Never use `eval` or `exec` on untrusted data.
- Disable imports: `exec(code, {'__builtins__': None}, {})`.
  - Trying to bypass import limit - `(2,3).__class__.__base__.__subclasses__()`
- Use sandboxing or virtual machines.
- Giving only specific lists of functions to run (remote method invocation).

## SQL Injection

Run SQL queries using by providing crafted user input.

Is bug: Yes

### Mitigations

- Use parameterized queries
  ```python
  cur.execute("SELECT * FROM Table WHERE Name = ? AND City = ?",[name,city])
  ```
- Validate input types.
- Escape strings safely.

## Heap Spraying

An attacker manipulates an application to allocate many objects containing malicious code in the heap, increasing the success rate of an exploit that jumps to a location within the heap

Is bug: No

### Mitigations

- Enable ASLR and DEP.
- Use safe allocators (guard pages, canaries, randomization - similar to stack protections).
- Randomize heap structures.

## Return Oriented Programming (ROP)

Reusing existing code (gadgets) for malicious execution.

Is bug: No

### Examples

### Mitigations

- Enable ASLR and Control Flow Integrity.
- Use non-executable stack/heap.

## IP or TCP layer IDS Evasion

Is bug: No

An attacker splits packets so that middleboxes (IDS/firewalls) and the end host reassemble differently. If the IDS “sees” one byte stream but the OS reconstructs a _different_ one, malicious content can slip past detection.

### Examples

- Send overlapping IPv4 fragments or overlapping TCP segments.
- Some reassembly policies choose “first wins,” others “last wins,” or follow OS-specific quirks.
- The IDS might treat the stream as harmless; the endpoint’s OS reconstructs harmful input (e.g., different HTTP request).
- Classic example: _Teardrop_ and other malformed fragments that lead to incorrect length calculations → crash/overflow on the target stack.

### Mitigations

- Make the IDS/firewall emulate the target OS reassembly behavior (OS fingerprinting + matching policy).
- Normalize traffic: drop malformed/overlapping fragments, enforce sane TTL/DF, clamp segment sizes.

## UDP Amplification & Spoofing

UDP is stateless, so it’s easy to spoof source IPs. If a service replies with much larger responses than the query, it becomes a reflector/amplifier.

Is bug: No

### Exapmles

- DNS amplification: attacker sends small spoofed queries (pretending to be the victim) to open resolvers; resolvers send large responses to the victim.

### Mitigations

- Stop spoofed traffic at ISPs and enterprise edges.
- Rate limiting, per-IP/AS limits.
- Application hardening: minimal responses, authentication for UDP services, disable legacy amplifying commands.

## TCP Spoofing / Injection

TCP connections start with sequence numbers (ISN). If ISNs are predictable, an attacker can spoof a 3-way handshake or inject data into an existing flow.

Is bug: No

### Mitigations

- Use strongly random ISNs (RFC-style cryptographic mixing of 4-tuple + secret).

## TCP SYN Flood

Send many SYNs (often spoofed). The server allocates half-open connection state and waits for the final ACK.The table fills so the legit clients can’t connect.

Is bug: No

### Mitigations

- SYN cookies: don’t allocate per-connection state on SYN. Instead, encode state into the SYN-ACK’s sequence number; only allocate if a valid ACK returns.

  - Pros: very effective under flood.
  - Caveats: limits some TCP options during attack, but modern stacks handle this gracefully.

- Backlog tuning & timeouts: increase `listen()` backlog, reduce SYN-ACK retries/timeouts, use larger connection queues.
- Distribute load: SYN proxy on Load Balancer/firewall, anti-DDoS services.
- Rate-limits / filters: throttle obvious offenders at ACLs/iptables.

## DNS Cache Poisoning

Make a recursive resolver cache a forged answer so clients get redirected to an attacker’s IP.

Requirements for the attacker: Their fake reply must match the outstanding query (TXID, source port, question name/type, etc.) and arrive first.

### Mitigations

- DNSSEC – cryptographic signatures on DNS records; validates authenticity (the fundamental fix).
- More entropy – randomize TXID and source port; optionally use 0x20 case randomization on QNAME.
- Operational controls – rate limiting (RRL), monitoring for anomalies, don’t run open resolvers (limit use only for your DNS server).

## FTP Bounce

In active FTP, the client sends `PORT <ip,port>` telling the server where to open the data connection. An attacker can abuse this to make the FTP server connect to a third party (internal host/port), effectively “bouncing” scans or data through the server.

### Mitigations

- Prefer PASV (passive) mode so the client initiates the data connection.
- On servers, restrict/validate `PORT`: only allow the client’s IP, block reserved/internal targets, or disable PORT entirely.
- Egress filtering on the FTP server; replace legacy FTP with SFTP/FTPS where feasible.

## SMTP Open Relay

An open relay lets anyone send mail to anywhere via your server, which allows users to send spam and will make hurt your IP or domain reputation damage, or even make it blacklisted.

### Mitigations

- Require SMTP AUTH and restrict relay to authenticated users or trusted networks.
- Deploy SPF, DKIM, and DMARC to authenticate senders and publish handling policy.
- Use rate limiting, greylisting, and sensible acceptance policies.

## XSS — Cross-Site Scripting

An attacker gets their JavaScript to run in a victim’s browser in the context of your site. That script can read data the page can read (e.g., session-bearing cookies if not `HttpOnly`), make API calls as the user, alter the DOM, etc.

### Examples

- Stored (persistent): Malicious input is saved on the server (e.g., a comment) and served to every viewer.
- Reflected: The payload comes from the request (URL/form) and is reflected in the response.
- DOM-based: The page’s own JS takes untrusted data (e.g., `location.hash`) and injects it into the DOM unsafely.

### Mitigations

- Output encoding/escaping by context (HTML text vs attribute vs JS vs URL). Prefer template engines with auto-escaping.
- CSP (Content-Security-Policy) to block inline scripts and restrict sources.
- Input validation (whitelists) to reduce dangerous inputs, but still escape on output.
- HttpOnly & Secure cookies, avoid reflecting untrusted input into scripts, and prefer same-site navigation patterns.

## CSRF — Cross-Site Request Forgery

An attacker tricks a logged-in user’s browser into sending a legitimate-looking request to your site (e.g. “transfer money”) without the user’s intent. The browser automatically includes cookies (session), so the server thinks it’s the user.

### Examples

- An attacker page can auto-submit a hidden form to that URL. The victim’s browser attaches the session cookie, and the server applies the change.

### Mitigations

- CSRF tokens (synchronizer pattern): unique, unpredictable token per session/form, verified server-side.
- SameSite cookies (`Lax`/`Strict`) to limit cross-site cookie sending.
- Check `Origin`/`Referer` as an additional signal (not sole control).

## Cpp-Specific Attacks

- Integer overflow (MAX_INT -> 0) - can be used to make program allocate create small buffers, so the attacker will perform buffer overflow.
- Use-After-Free (UAF) - attacker saves a pointer that was once used, makes system allocate another struct in the same area, and then gain access system components. To prevent - NULLify after free.

---
