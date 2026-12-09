---
source: blearning/openu-cs/software-tests/09-8-fsm-based-testing-uio-ds-w-set/_index.md
---
### Plain words

Some systems have _memory_ — the same input does different things depending on what happened before (a vending machine, a login flow). We model these as a **Finite State Machine (FSM)**: a set of states with labelled transitions ("on input `a`, go from state s0 to s1 and output 0"). To test such a system you need to confirm it's really _in_ the state you think it is. The three tools all answer "which state am I in?" by feeding inputs and watching outputs: a **UIO** is a fingerprint for _one_ state, a **DS** is a single fingerprint that identifies _every_ state at once, and a **W-set** is a _collection_ of short inputs that together tell all states apart. UIO and DS don't always exist; a W-set always does (for a well-behaved FSM).

**Key definitions.**

- **Mealy FSM** = ⟨S, I, O, s₀, δ, λ⟩ — states S, inputs I, outputs O, start state s₀, a next-state function δ (state+input→state), an output function λ (state+input→output). "Mealy" means the output is produced **on the transition** (it depends on both the current state and the input), not just on the state.
- **Four assumed properties:** **completely specified** (every state has a defined transition & output for every input — δ,λ are "total"), **deterministic** (one input → exactly one next state), **reduced** (no two states behave identically — otherwise you couldn't tell them apart), **strongly connected** (you can get from any state to any other). The UIO/DS/W theory assumes _reduced_.
- **UIO (Unique Input-Output) for state sᵢ** — an input sequence whose _output_ is **different from what every other state would produce** on that same sequence. So observing that output proves "I was in sᵢ" — a fingerprint for one state. An FSM "has a UIO" only if **every** state has one.
- **Distinguishing Sequence (DS)** — one _single_ input sequence that yields a **different output for every state** — one fingerprint that identifies all states at once. A DS ⇒ every state trivially has a UIO. Not every reduced FSM has a DS.
- **Characterizing set W** — a _set_ of sequences {w₁,…,wₖ} that **together** tell all states apart (no single one has to; the combination does). Always exists for a reduced FSM. A DS is just the special case where one sequence suffices (|W|=1).
- Key implication (exam favorite): **if even one state has no UIO ⇒ there is no DS** (because a DS would hand every state a UIO). The reverse isn't true.

**Small example — one FSM, all three fingerprints side by side.** 3 states, I={a,b}, O={0,1} (read `s2 / 0` as "go to s2, output 0"):

| state  | on `a` | on `b` |
| ------ | ------ | ------ |
| **s1** | s2 / 0 | s1 / 0 |
| **s2** | s3 / 1 | s1 / 0 |
| **s3** | s1 / 1 | s2 / 0 |

- **DS = `aa`.** Feed the input sequence `aa` starting from each state and read off the two outputs: s1→`01`, s2→`11`, s3→`10`. All three output strings differ ⇒ this one sequence identifies _every_ state. (Trace s1: `a` outputs 0 and moves s1→s2, then `a` outputs 1 and moves s2→s3 ⇒ `01`.)
- **UIO per state** (one fingerprint each; lengths may differ). Length-1 `a` gives outputs s1=0, s2=1, s3=1 — so output `0` on `a` is unique to **s1** ⇒ **UIO(s1) = `a`**. s2 and s3 tie on `a` (both 1) and `b` outputs 0 everywhere, so they need length 2: **UIO(s2) = `aa`** (output `11`), **UIO(s3) = `aa`** (output `10`). Note a DS automatically serves as a UIO for every state — that's why `aa` works for all three.
- **W = {`aa`}.** Because a DS exists, the characterizing set collapses to just that one sequence (|W|=1 ⇔ the single word _is_ a DS). No length-1 set could do it here — `a` can't separate s2 from s3 and `b` outputs `0` for all states, so s2 and s3 only diverge from length 2 onward. Contrast **Worked example 3** below, where there is _no_ DS and W genuinely needs two words `{a, b}`.

**The recipes.**

_(a) Find or refute a UIO for a state sᵢ — the **UIO tree**._ Goal: find the shortest input sequence `w` whose output from sᵢ differs from the output _every other_ state gives on that same `w`. Observing that output then proves "I was in sᵢ." You search for `w` by growing a tree one input at a time.

The idea in one sentence: **start by assuming every state could be mistaken for sᵢ, then feed inputs that peel away the states whose output differs, until only sᵢ is left.** The group you track is the **look-alike set** — the states that, on the inputs applied so far, have produced the **exact same output string as sᵢ** (so from the outside they still look identical to sᵢ, i.e. you cannot yet tell them apart from it). For each look-alike also record **which state it has now moved to**, since that determines its next output.

- **Root (no input yet):** no output seen, so no state can be ruled out — the look-alike set is **all states**, each still sitting at itself.
- **Apply input `x`:** compute the output `x` gives from sᵢ's _current_ state — call it `o`. Any look-alike whose output on `x` **≠ `o`** has just revealed itself as different ⇒ **remove it**. The ones whose output **= `o`** still look like sᵢ; advance each of them (and sᵢ) to its next state.
- **Success:** the look-alike set shrinks to just **{sᵢ}** — no other state still matches sᵢ's output string ⇒ the inputs along this path are a **UIO** for sᵢ.
- **Dead branch:** sᵢ's current state becomes the **same** state as another look-alike's current state (a **collision** — from here they give identical output and next-state forever, so no input can ever separate them), or the look-alike set repeats one seen earlier (a loop).
- **No UIO:** if _every_ branch dies (collision/loop) before the set reaches {sᵢ}, then sᵢ has no UIO.

**Worked mini-example (the 3-state machine above): find UIO(s2).** "look-alikes" = states still matching s2's output so far; `@` shows where each has moved.

```
start:  look-alikes {s1, s2, s3}         (no input yet — anyone could be s2)
  └─ a → s2 outputs 1 (moves →s3).  s1 outputs 0 ≠ 1 ⇒ removed.  s3 outputs 1 = 1 ⇒ still a look-alike (→s1)
         look-alikes { s2@s3 , s3@s1 }    (s3 still matches s2's output "1" so far)
      └─ a → s2 (now at s3) outputs 1 (→s1).  s3 (now at s1) outputs 0 ≠ 1 ⇒ removed
             look-alikes { s2 }           ★ only s2 remains ⇒ UIO(s2) = `aa`  (s2's outputs = 1,1)
```

**UIOs really can be a _different word per state_** (each state's tree terminates as soon as _that_ state is isolated — via whatever input does it, at whatever depth). Worked example:

| state  | on `a`     | on `b`     |
| ------ | ---------- | ---------- |
| **s1** | s1 / **1** | s2 / 0     |
| **s2** | s3 / 0     | s2 / **1** |
| **s3** | s2 / 0     | s1 / 0     |

- **UIO(s1) = `a`** — `a` gives s1 output **1**, unique (s2,s3 give 0). Tree isolates s1 in **one** step via `a`.
- **UIO(s2) = `b`** — `b` gives s2 output **1**, unique (s1,s3 give 0). Isolated in one step via a **different input** (`b`, not `a`).
- **UIO(s3) = `ab`** — s3 outputs `0` on both `a` and `b` (ties with someone each time), so length-1 fails; `ab` gives s3 → `01`, unique (s1→`10`, s2→`00`). Needs **two** steps.

So the three UIO trees genuinely diverge: `a`, `b`, `ab` — different first inputs _and_ different lengths. (This machine also happens to have a DS = `ab`, which is why s3's shortest UIO equals it — but s1 and s2 get away with far shorter, state-specific words. That's the whole point of UIOs over a DS: **per-state, often cheaper**.)

Reading it: the first `a` already peels off s1 (it alone output 0), but s3 still shadows s2 (both output 1); the second `a` finally splits them (s2 → 1, s3 → 0), leaving s2 alone. s1 needed no tree at all — a single `a` makes its output `0` unique (see the small example above). **To _refute_** a UIO you run the same tree and show every branch hits a collision or loop — worked next.

_(b) DS tree:_ node = **partition of S into blocks**. Develop on input x: within each block group states by output on x; child blocks = each group's next-states. Prune:

| Rule               | Condition                             | Meaning                              |
| ------------------ | ------------------------------------- | ------------------------------------ |
| **D1 homogeneous** | a block has a **repeated state**      | inseparable → prune (dead)           |
| **D2 singleton**   | **every** block is a singleton        | root→node path **is a DS** (success) |
| **D3 loop**        | child block already on root→node path | prune                                |

First D2 ⇒ DS = that input path. All branches die D1/D3 ⇒ **no DS**.

_(c) Characterizing set W:_ build the output table for short words (length 1, then 2, …); greedily pick words so **every pair of states differs on ≥1 word**; present W + per-state output table; the per-state output **column-vectors must all be distinct (no 2 columns have the same values)**.

_(d) Conformance tests:_ "conformance testing" = checking a real implementation matches the FSM spec. A **transfer sequence** `transfer(sᵢ)` is just a shortest input sequence that drives the machine from the start state s₀ to state sᵢ (so you can reach the state you want to test). Build them with a BFS **spanning tree** from s₀; the collection is the **state cover**. Then `V` is your chosen state-identifier (UIO, DS, or W).

- **State coverage** (verify every state exists): for each sᵢ, run `transfer(sᵢ)·V(sᵢ)` — go to sᵢ, then apply its fingerprint to confirm you're really there.
- **Transition coverage** (verify every transition, stronger): for each edge sᵢ—x→sⱼ, run `transfer(sᵢ)·x·V(sⱼ)` — go to sᵢ, take input `x`, then fingerprint to confirm you landed in the expected sⱼ. Transition coverage ⊋ state coverage (⊋ = strictly stronger). (Weaker alternative: a **transition tour** from s₀ that just walks every edge and checks outputs, without confirming the target state.)

**Worked example 1 — prove no UIO ⇒ no DS.** 3 states, I={a,b}, O={0,1}:

| state | a      | b      |
| ----- | ------ | ------ |
| s0    | s1 / 0 | s2 / 0 |
| s1    | s0 / 1 | s2 / 0 |
| s2    | s1 / 0 | s0 / 1 |

**Why s0 has no UIO** — run the UIO tree from s0 and try each possible _first_ input:

- Start with **a**: s0 outputs 0 and goes to s1 — but s2 _also_ outputs 0 and _also_ goes to s1. After `a`, s0 and s2 sit in the **same state** having produced the **same output**, so from here they behave identically forever. **Collision** — this branch is dead.
- Start with **b**: s0 outputs 0 and goes to s2 — but s1 _also_ outputs 0 and goes to s2. Same trap, this time with s1. Dead.

Both possible first inputs trap s0 in a collision (same output **and** same next-state as another state), and a collision can never be undone ⇒ **s0 has no UIO.** And a single state with no UIO is enough to conclude **there is no DS** (a DS would have to hand _every_ state a UIO). _(The DS tree agrees: both children of the root contain a repeated state — rule D1.)_

_If instead a question changes one edge_ — say `s2 —b→ s0` becomes `s2 —b→ s0 / 0`: first re-check the changed edge, but the two blocking collisions above (on `a`: s0,s2→s1/0; on `b`: s0,s1→s2/0) don't involve it ⇒ **still no UIO, no DS.** (Always re-check the changed edge first.)

**Worked example 2 — DS exists; show the tree.** 5 states; following branch **aba**:

```
root      [ {0,1,2,3,4} ]
  └─a→    [ {0,2,3}, {1,2} ]
       └─b→ [ {0},{0},{3,4},{3} ]
            └─a→ [ {1},{2},{2},{3},{3} ]   ★ D2 all singletons ⇒ DS = a·b·a
```

Verification (all 5 outputs of `aba` distinct): s0=001, s1=100, s2=101, s3=110, s4=010.

**(b) Minimum DS length for n states.** A DS must give each of the n states a **distinct output string**. A length-`L` sequence over an output alphabet of size `m` can produce only `mᴸ` different strings, so to tell n states apart you need **`mᴸ ≥ n`** ⇒ **`L ≥ ⌈log_m n⌉`**. Just take the **smallest `L` with `mᴸ ≥ n`** (unambiguous; equals `⌊log_m n⌋ + 1` for non-power `n` — same value, so the course writes it "`log_m n + 1`" — but do **NOT** compute `⌈log_m n⌉ + 1`). Examples with `m=2`: n=5 → `2ᴸ ≥ 5` ⇒ **L=3** (`2²=4<5≤8=2³`); n=23 → `2ᴸ ≥ 23` ⇒ **L=5** (`2⁴=16<23≤32=2⁵`).

**Worked example 3 — no DS, give W.** FSM: s0 a/0→s1, b/0→s2; s1 a/0→s1, b/1→s1; s2 a/1→s2, b/0→s2.
Root: on **a**, s0,s1 both →s1/0 (D1); on **b**, s0,s2 both →s2/0 (D1) ⇒ **no DS.**
**W = {a, b}** (minimal): _a_ separates {s0,s1} from s2; _b_ separates {s0,s2} from s1. Output vectors s0=(0,0), s1=(0,1), s2=(1,0) — distinct ✓. Dropping either word merges a pair.

**Worked example 4 — full conformance test table ("write all the test cases").**

| state  | `a`    | `b`    |
| ------ | ------ | ------ |
| **s0** | s1 / 0 | s3 / 1 |
| **s1** | s2 / 1 | s2 / 0 |
| **s2** | s0 / 1 | s2 / 1 |
| **s3** | s2 / 1 | s1 / 1 |

This FSM has **no single DS**, so the **state-verification sequence is the reached state's UIO** — `UIO(s0)=a`, `UIO(s1)=b`, `UIO(s2)=aa`, `UIO(s3)=bb`. **Reset = `R`** (applied last). **Transfer sequences** from s0: `transfer(s0)=ε`, `transfer(s1)=a`, `transfer(s2)=aa`, `transfer(s3)=b`. The _Input sequence_ column is the whole run — **`transfer @ input-under-test @ UIO(reached) @ R`** — with `@` separating the four parts. There are `4 states × 2 inputs = 8` transitions ⇒ 8 rows:

| State | Input under test | Input sequence | Expected output (input) | Reached | Expected output (verification UIO) |
| :---: | :--------------: | :------------: | :---------------------: | :-----: | :--------------------------------: |
|  s0   |       `a`        |    `a@b@R`     |            0            |   s1    |               **0**                |
|  s0   |       `b`        |    `b@bb@R`    |            1            |   s3    |               **10**               |
|  s1   |       `a`        |   `a@a@aa@R`   |            1            |   s2    |               **10**               |
|  s1   |       `b`        |   `a@b@aa@R`   |            0            |   s2    |               **10**               |
|  s2   |       `a`        |   `aa@a@a@R`   |            1            |   s0    |               **0**                |
|  s2   |       `b`        |  `aa@b@aa@R`   |            1            |   s2    |               **10**               |
|  s3   |       `a`        |   `b@a@aa@R`   |            1            |   s2    |               **10**               |
|  s3   |       `b`        |   `b@b@b@R`    |            1            |   s1    |               **0**                |

Reading a row (`s2, a`): reset to s0, run `transfer(s2)=aa` to reach s2, apply the input-under-test `a` (expect output **1**, lands in **s0**), then apply `UIO(s0)=a` and expect its output **0** — which confirms you really reached s0; finally `R` resets. Columns 5–6 come straight from the table: column 5 = `δ(state, input)`, column 6 = the reached state's own UIO output. _(Because there's no DS here, the verification sequence **changes per row** — it's whichever UIO belongs to the reached state.)_

**Exam patterns & gotchas.**

- **Prove non-existence rigorously:** give the structural reason — the (output, next-state) **collision** between two states means no input ever separates them; back it with the pruned tree (all branches D1/D3).
- **No UIO ⇒ no DS** (use freely); reverse is false.
- **No DS ⇒ use W** (always works for reduced FSM); substitute W wherever you'd use the DS in conformance tests.
- **"Change one label":** re-check whether the changed edge is one of the colliding ones; one label change can create or destroy a DS.
- **Which input is the "input under test" in a state-verification row?** To verify that transition `Sᵢ —x→ Sⱼ` lands you in `Sⱼ`, the **input under test is `x`** (the transition's own input) — you apply `x`, then apply `Sⱼ`'s **DS/UIO** to confirm you actually reached `Sⱼ`.

**Cheat sheet — UIO vs DS vs W:**

|                | UIO                     | DS                     | W                             |
| -------------- | ----------------------- | ---------------------- | ----------------------------- |
| What           | one seq per state       | one seq for all states | a _set_ of seqs               |
| Count          | n seqs (varied lengths) | 1                      | k≥1                           |
| Always exists? | No                      | No                     | **Yes** (reduced FSM)         |
| Built via      | UIO tree                | DS tree                | output table, pair-cover      |
| Relation       | DS ⇒ all UIOs           | DS ⇒ each UIO          | len(W) =1 ⇒ that word is a DS |

DS-tree pruning: **D1** repeated state in a block = dead; **D2** all singletons = DS found; **D3** repeated block = loop. Conformance: spanning tree → state cover → `transfer·V` per state; transition cover = `transfer(sᵢ)·x·V(sⱼ)` per edge.

---
