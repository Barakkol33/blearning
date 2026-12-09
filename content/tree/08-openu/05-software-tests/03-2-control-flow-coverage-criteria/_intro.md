---
source: blearning/openu-cs/software-tests/03-2-control-flow-coverage-criteria/_index.md
---
### Plain words

"Control flow" = the order in which statements run and the branch points (`if`, loops) that decide the route. We draw the program as a map — the **Control Flow Graph (CFG)** — and then pick coverage rules that say how thoroughly the map must be walked: every box? every fork-direction? every combination of conditions in a fork? The rules get progressively stronger (and need more tests). The recurring exam skills are: _draw the CFG_, _pick the smallest test set that satisfies a given rule_, and _say how many tests each rule needs_.

**Key definitions:**

- **CFG (Control Flow Graph)** — a diagram of the program's possible routes. Three node shapes: **computation** (rectangle = straight-line code that just runs top to bottom), **decision** (diamond = a condition, with a True edge and a False edge coming out), **merge** (circle = where two branches rejoin). Assume one **entry** and one **exit**; number every node so you can name paths like `1,2,3`.
- **Statement (node) coverage** — every node runs at least once. This is the _weakest_ rule (bare minimum: "no line of code went completely untested").
- **Branch (edge/decision) coverage** — every decision is taken **both** ways: each `if` goes True at least once and False at least once. **Subsumes statement** (see §4 — it forces every node to run too, so it's strictly stronger).
- **Basic-condition coverage** — in a compound condition like `a && b`, each _elementary_ (atomic) part `a` and `b` is individually made both True and False at some point. _Incomparable with branch_ (neither one guarantees the other — see §4 [CE2](#counterexample-library)).
- **Branch-and-condition** — satisfy branch coverage AND basic-condition coverage at the same time.
- **Compound-condition** — test _every combination_ of the atomic conditions in one decision. With N atoms that's up to **2ᴺ** combinations (short-circuit evaluation — where `&&`/`||` stops early once the result is decided — removes some impossible combinations).
- **MC/DC (Modified Condition/Decision Coverage)** — for _each_ atomic condition, show it matters _on its own_: find two tests that differ in **only that one condition** and produce **opposite** overall decision results (proving that condition alone can flip the outcome). This needs about **N+1** tests for N conditions — far fewer than the 2ᴺ of compound-condition — because each test is reused across several conditions. Required by aviation-safety standards **DO-178B / ED-12B**.
- **Cyclomatic complexity (McCabe, `V(G)`)** — a number measuring a module's **branching complexity** = the count of **linearly independent paths** through its CFG (equivalently, the size of a _basis set_ of paths). Both course books define it as **`V = e − n + 2`** (`e` = edges, `n` = nodes of the CFG; with `P` disconnected components it's `e − n + 2P`). Two equivalent shortcuts:
  - **`V = (# binary decision points) + 1`** — count each `if`/`while`/`for`/`case` and each `&&`/`||`; an `else` is **not** a decision. (Fastest by hand.)
  - `V` = number of enclosed regions of the planar CFG, `+1`.
    It measures _control structure, not size_, and equals the number of independent paths **cyclomatic testing** aims to cover. Rule of thumb (P&Y): `<20` simple, `>50` may be untestable.
  - _Worked example_ (`calculateCyclomaticComplexity`):
    ```
    while (y < 100) {          // decision 1
      if (y % 5 == 0) ...      // decision 2
      else if (y % 3 == 0) ... // decision 3
      else ...                 // (else is NOT a decision)
    }
    ```
    3 binary decisions (`while`, `if %5`, `else-if %3`) ⇒ **`V = 3 + 1 = 4`** (the same 4 you'd get from `e − n + 2` after drawing the CFG).
- **Path (all-paths) coverage** — execute **every complete route from entry to exit** at least once. It is the **strongest** structural criterion (it subsumes all the others — cover every path and you cover every edge, node, and condition combination along the way), but it is usually **infeasible**: a single loop creates unboundedly many paths (0, 1, 2, … iterations ⇒ infinitely many tests), and even loop-free code with `k` independent decisions has up to **2ᵏ** paths. That blow-up is exactly why the weaker criteria (and, for loops, **boundary-interior** below) exist. When you _are_ asked for a path-coverage test set (loop-free code only), list one input per feasible entry→exit path and mark any **infeasible** path (no input can drive it) rather than inventing one.
- **Infeasible (inexecutable) path** — a route that exists on the CFG diagram but **no input can ever actually make the program take**, because the branch choices along it **contradict each other**. Simple example: a path that needs `x > 0` at one `if` and later `x < 0` at another `if`, with `x` never changed in between — no single `x` is both, so the path can never run. **How to detect it:** walk the path and AND together the condition each decision forces (True → the condition, False → its negation) into one big formula — the **path condition** — then ask "can any input satisfy all of these at once?" (this is exactly symbolic execution, §6). If the formula is **contradictory (unsatisfiable / UNSAT)** → the path is **infeasible**; if some assignment satisfies it → the path is **feasible** and that assignment is an input that drives it. Infeasible paths are why you can rarely reach 100% path- or du-path coverage: you **drop them and write "infeasible" (with the contradiction)** instead of inventing an input.
- **Boundary-interior** — a way to tame loops (which otherwise create infinitely many paths). It splits the loop paths into two classes. **Full coverage of each is about _every subpath through the loop body_, not just iteration count** — this is the part people get wrong:
  - **Boundary tests (full coverage)** = for **every distinct subpath through the loop body**, one feasible path that _enters the loop and exits after that single iteration_ — **plus** the path that _skips the loop entirely_. Mechanically: unfold the CFG into a tree up to the **first repeated node** (the loop condition on its 2nd arrival), then stop and exit; **provide one feasible path per branch of that tree.** ⚠️ One single-iteration path is **not** enough if the body has an `if` — you need _one per body-subpath_. In this course, this boundary set is the expected answer.
  - **Interior tests (full coverage)** = paths that iterate **≥2 times where the first two iterations take _different_ body-subpaths**; you enumerate the body's branch outcomes over iterations 1 and 2. Needs unfolding a **second** iteration, so the first-repeated-node tree does **not** produce them. The _more general_ requirement — usually not required on the exam.
  - **Why the exam accepts boundary-only** (despite the name): the course grades against **P&Y's operational definition**, which *stops at the first repeated node* and calls that whole set "boundary/interior coverage" — the criterion **groups paths that differ only in how they repeat the loop body**, so one representative per body-subpath (first pass) suffices. The genuine interior tests (≥2 differing iterations) are dropped **for tractability** (they explode combinatorially / go infeasible). So boundary-only under-covers Howden's full "interior" *by design*, and is the accepted answer.
  - **Concrete `while(c){ if(d) X else Y }`:** the body has two subpaths (`d`-True→X, `d`-False→Y).
    - **Boundary (3 tests):** skip loop (`c` false at once) · one iteration through **X** (`d`=T) · one iteration through **Y** (`d`=F).
    - **Interior (4 tests):** two iterations with `d` = **TT, TF, FT, FF** (the TF/FT cases — where the iterations differ — are the ones that truly define "interior").
  - Quick test (course clarification): a feasible path starting with the unfolded prefix — _one iteration then exit → boundary; two-or-more **differing** iterations → interior._ Also aim for full **branch** coverage on any branches **outside** the loop.
- **Loop-boundary adequacy** — a simpler loop rule: run each loop **0 times, exactly 1 time, and more than 1 time** (the three qualitatively different loop behaviors).

### ⚠️ Loop-boundary vs boundary-interior — don't confuse them

The word "boundary" means different things.
Here "boundary" is a false friend: a _loop-boundary_ "boundary" is an **iteration-count edge case** (0/1/many); a _boundary-interior_ "boundary" test is a **path that barely enters the loop**.

- **Subsumption:** "A subsumes B" means A is at least as strong — any test set that satisfies A automatically satisfies B, for _every_ program. (Full treatment in §4.)

**The recipe:**

_Drawing the CFG:_ one node per basic block; each `if`/loop condition = a diamond with T/F edges; loop back-edge returns to the condition node; merge after branches. Number nodes; label which source line each represents (line numbers are required).

_Drawing a CFG that spans **two functions** (caller + a callee you're told to include, e.g. `f()` calls `printProduct()`):_ **inline the callee's own CFG at the call site** — don't draw it as a single opaque node. At the call, add an edge **into the callee's entry**, draw the callee's full subgraph (its own diamonds/nodes), then an edge from the callee's **exit back to the caller's next node** — and if the callee **returns a value**, draw that return edge back to where the caller uses it (a classic lost point: forgetting the return-value edge). Number nodes continuously across **both** functions so you can name paths/du-paths over the whole thing.

_Branch coverage + denominator:_ denominator = **number of outgoing edges from decision nodes** = 2 × (number of decisions counted as branches). Example: two `if`s → **4 branches**. Pick a minimal input set hitting each diamond's T and F.

_Boundary-interior (the high-value recipe):_

1. Draw CFG, identify the loop condition node.
2. **Unfold into a tree**, expanding until you reach a node you've _already visited_ (the loop-condition node on its second arrival), then stop and exit the loop.
3. Enumerate every root-to-leaf subpath. **Always include the path that does NOT enter the loop** (condition false on first arrival).
4. For each subpath, find a _feasible_ concrete input. If a prefix is infeasible (e.g. inner index can't exceed outer on iteration 1), state "infeasible" and continue.
5. Each path starts at entry, ends at exit. The set should be **minimal**.

_Compound vs basic condition counting:_

- Compound-condition tests for a single decision with N elementary conditions = up to **2ᴺ**. To "need >100": use **N=7** (`2⁷=128 > 100`) elementary conditions in one decision.
- Basic-condition tests for that same decision = **2** (all-true row + all-false row suffice).

_Building a minimal MC/DC set (list-the-table-then-pick; P&Y §12.5):_ MC/DC = _each_ atomic condition must be shown to **independently flip the decision**. Target **N+1** tests for N conditions.

1. **List the full truth table** — all `2ᴺ` rows of the N atomic conditions.
2. **Mark infeasible rows** — cross out combos no input can produce (e.g. `income>50000`=F while `income>70000`=T; two conditions on the same variable). Do this **first** — you may not use an infeasible row in a pair.
3. **Compute the Decision** for every feasible row.
4. **For each condition Cᵢ, find an independence pair:** two feasible rows that differ in **only Cᵢ** (all other conditions equal) and give **opposite** Decisions. The two rows _prove_ Cᵢ matters on its own.
5. **Reuse rows to minimize:** one row can anchor several conditions' pairs (P&Y: "the same test case can cover several basic conditions"). Greedily pick anchors that serve multiple Cᵢ → the set shrinks toward **N+1**.
6. **Present the pairs:** list the chosen tests and, per condition, which two rows form its pair. The minimal set is **not unique** — any valid selection is accepted; short-circuit/coupling may force slightly more than N+1.

- _Don't-cares (`–`)_ are allowed for a condition not evaluated (short-circuit) — it can shrink the table.

**Worked example:**

```java
void checkNumbers(int[] numbers) {
  2: for (int i=0; i<numbers.length; i++)
  3:   if (numbers[i] % 2 == 0)        // even?
  4:     if (numbers[i] > 10)          // >10?
  5:       System.out.println(...);
  8: (exit)
}
```

**CFG** — nodes: **1** `i=0` · **2** `i<len?` (loop cond) · **3** `even?` · **4** `>10?` · **5** print · **6** `i++` · **8** exit. `(T)/(F)` = branch; node 6 is the loop back-edge to 2:

```
      1: i = 0
         |
         v
  +-->  2: i < len?  --F-->  8: exit
  |       | T
  |       v
  |     3: even?  --F-->  6      (odd -> skip to i++)
  |       | T
  |       v
  |     4: >10?   --F-->  6      (not >10 -> skip to i++)
  |       | T
  |       v
  |     5: print  ------>  6
  |                        |
  +----- 6: i++  <---------+
```

Unfold to the first repeated node (2 on its 2nd arrival) → **minimal boundary-interior set (4 paths = skip + one per loop-body subpath):**

```
1,2(F),8                       input []   -> loop not entered, exit
1,2(T),3(T),4(T),5,6,2(F),8    input [12] -> even & >10  -> prints
1,2(T),3(T),4(F),6,2(F),8      input [2]  -> even, not >10 -> nothing
1,2(T),3(F),6,2(F),8           input [3]  -> odd -> nothing
```

**Worked examples — two CFGs, every criterion shown its own test set:**

The definitions above say _what_ each rule demands; here are two tiny programs where you can watch each rule pick its inputs. **CFG-A** (one compound `if`, no loop) drives the _condition_ family; **CFG-B** (a loop with an inner `if`) drives the _loop_ family. _(Diagrams are mermaid; if your README→PDF path doesn't render mermaid, the edge-list + path tables under each diagram carry the same information.)_

**CFG-A — `if (a>0 && b>0)`** — atoms `A=(a>0)`, `B=(b>0)`, decision `D = A && B`:

```mermaid
flowchart TD
    A1["1: read a, b"] --> A2{"2: a>0 && b>0"}
    A2 -->|True| A3["3: label = both-pos"]
    A2 -->|False| A4["4: label = not-both"]
    A3 --> A5(("5: print label"))
    A4 --> A5
```

Edges: `1→2`, `2→3` (T), `2→4` (F), `3→5`, `4→5`. Four input classes: `(1,1)=TT`, `(1,−1)=TF`, `(−1,1)=FT`, `(−1,−1)=FF` — only `TT` makes `D` true.

| Criterion                | What it forces here                                        | Minimal test set `(a,b)`    | #                       |
| ------------------------ | ---------------------------------------------------------- | --------------------------- | ----------------------- |
| **Statement**            | reach nodes 1–5 (one D-true + one D-false)                 | `(1,1)`, `(1,−1)`           | 2                       |
| **Branch / edge**        | take edge `2→3` and edge `2→4`                             | `(1,1)`, `(1,−1)`           | 2                       |
| **Basic-condition**      | `A` both ways, `B` both ways                               | `(1,1)`, `(−1,−1)`          | 2                       |
| **Branch-and-condition** | the two obligations above at once                          | `(1,1)`, `(−1,−1)`          | 2                       |
| **Compound-condition**   | every atom combo (short-circuit merges the two `A=F` rows) | `(1,1)`, `(1,−1)`, `(−1,·)` | 3 (4 w/o short-circuit) |
| **MC/DC**                | each atom flips `D` on its own                             | `(1,1)`, `(−1,1)`, `(1,−1)` | 3 = N+1                 |
| **Path**                 | every entry→exit route (only 2 exist)                      | `(1,1)`, `(1,−1)`           | 2                       |

Reading the rows:

- **Statement and branch coincide _here_** — with a single decision, reaching both node 3 and node 4 _is_ taking both edges. They diverge only when a node can be reached without covering every edge into it.
- **MC/DC pairs:** `A` is shown to matter by `{(1,1)=TT→D=T, (−1,1)=FT→D=F}` (only `A` changed, `D` flipped); `B` by `{(1,1)=TT→D=T, (1,−1)=TF→D=F}`. Three tests, `(1,1)` reused across both pairs — that's the `N+1`, not `2²`.
- **Why basic-condition ≠ branch (they're incomparable):** the suite `{(1,−1)=TF, (−1,1)=FT}` gives `A` both values _and_ `B` both values — basic-condition satisfied — yet **both** rows make `D` false, so edge `2→3` is never taken. Full basic-condition, broken branch. (The reverse gap — full branch, missing a condition combo — is CE1 in §4.)

**CFG-B — `while (i<n) { if (arr[i]<0) neg++ }`** — loop cond `c=(i<n)`, body cond `d=(arr[i]<0)`:

```mermaid
flowchart TD
    B1["1: i=0, neg=0"] --> B2{"2: i < n ?"}
    B2 -->|"False (exit)"| B7(("7: return neg"))
    B2 -->|"True (enter)"| B3{"3: arr[i] < 0 ?"}
    B3 -->|True| B4["4: neg++"]
    B3 -->|False| B5["5: skip"]
    B4 --> B6["6: i++"]
    B5 --> B6
    B6 --> B2
```

Edges: `1→2`, `2→7` (c F, skip), `2→3` (c T, enter), `3→4` (d T), `3→5` (d F), `4→6`, `5→6`, `6→2` (back-edge). The body has **two subpaths**: `d`-T = `3→4` (call it **X**), `d`-F = `3→5` (**Y**).

- **Path coverage is infeasible** here: the back-edge `6→2` lets the loop run 0, 1, 2, … times → unboundedly many entry→exit routes. _This is exactly why the loop criteria below exist._

- **Loop-boundary** — run the loop **0 / 1 / >1** times, indifferent to which body path runs:

  | Iters | Input       | Path                    |
  | ----- | ----------- | ----------------------- |
  | 0     | `arr=[]`    | `1,2,7`                 |
  | 1     | `arr=[5]`   | `1,2,3,5,6,2,7`         |
  | >1    | `arr=[5,5]` | `1,2,3,5,6,2,3,5,6,2,7` |

  3 tests; never forced through **X** (cares about count, not path).

- **Boundary-interior — boundary set** (the course's expected answer): unfold to the first repeated node (`2` on its 2nd arrival), then one feasible path **per body-subpath**, **plus** the skip path:

  | Case                         | Input      | Path            |
  | ---------------------------- | ---------- | --------------- |
  | skip loop                    | `arr=[]`   | `1,2,7`         |
  | 1 iter through **X** (`d`=T) | `arr=[−1]` | `1,2,3,4,6,2,7` |
  | 1 iter through **Y** (`d`=F) | `arr=[5]`  | `1,2,3,5,6,2,7` |

  3 tests. These 3 already hit **every edge** of the CFG → boundary-interior **subsumes branch**. A single-iteration-only version (skip + one pass) would miss the **X** path — that's the trap the definition warns about.

- **Boundary-interior — interior set** (the fuller rule, usually _not_ required): iterate **≥2 times** and enumerate the first two body outcomes `dd`:

  | `dd` | Input         |
  | ---- | ------------- |
  | TT   | `arr=[−1,−2]` |
  | TF   | `arr=[−1, 5]` |
  | FT   | `arr=[5, −1]` |
  | FF   | `arr=[5, 8]`  |

  The **TF / FT** rows — where the two iterations take _different_ body paths — are what genuinely distinguish "interior" from "boundary."

Tie-back to the ladder: CFG-A's rows climb `statement → branch → branch-and-condition → {compound, MC/DC}`; CFG-B shows why `path` is unreachable, and how `boundary-interior` (top of the ladder) and `loop-boundary` (base, incomparable) tame the same loop differently.

**Exam patterns & gotchas:**

- **Don't forget the loop-not-entered path** — always part of the boundary set.
- **Subsumption facts to quote** (all disproofs live in §4's [Counterexample library](#counterexample-library)):
  - boundary-interior **subsumes branch** (covering every subpath including in-loop branches covers every T/F edge).
  - branch **subsumes statement**; statement does NOT subsume branch.
  - branch does **NOT** subsume compound-condition → [CE1](#counterexample-library) (`if(a&&b)`, suite (T,T),(T,F): full branch, never tests (F,T)/(F,F)).
  - **basic-condition and branch are incomparable** → [CE2](#counterexample-library).
  - **loop-boundary and statement have NO subsumption either way** → [CE3](#counterexample-library) (both-directions counterexample).

**Cheat sheet — criteria, denominators, subsumption:**

| Criterion            | Obligation (denominator)                            | # tests (rough) | Subsumes                      |
| -------------------- | --------------------------------------------------- | --------------- | ----------------------------- |
| Statement            | each node/basic block                               | —               | (weakest)                     |
| Branch               | each decision edge = **2 × #decisions**             | ≥ #edges        | statement                     |
| Basic condition      | each elem. cond. T & F = **2 × #elem-conds**        | 2 (often)       | — (incomparable w/ branch)    |
| Branch-and-condition | branch ∪ basic-condition                            |                 | branch, basic-cond            |
| Compound condition   | every combination per decision = **≤ 2ᴺ**           | up to 2ᴺ        | branch-and-condition          |
| MC/DC                | 2 obligations per elem. condition                   | **~N+1**        | branch-and-condition          |
| Boundary-interior    | each subpath of CFG unfolded to first repeated node | varies          | branch                        |
| Loop-boundary        | loop runs **0, 1, >1**                              | 3 per loop      | — (incomparable w/ statement) |
| Path / all-paths     | every path                                          | ∞ w/ loops      | everything                    |

**Subsumption ladder (strong → weak):** all-paths ⊃ boundary-interior ⊃ {MC/DC, compound-condition, cyclomatic, LCSAJ} ⊃ branch-and-condition ⊃ branch ⊃ statement; basic-condition and loop-boundary sit at the base, _incomparable_ to branch/statement respectively. _(This is the **idealized, possibly-infeasible** model — the one the exams use; see the note at §4's diagrams.)_

---
