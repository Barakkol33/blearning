---
source: blearning/openu-cs/software-tests/05-4-subsumption-master-cheat-sheet/_index.md
---
### Plain words

"Subsumption" ranks coverage criteria by strength. Saying **A subsumes B** means: _if you've satisfied A, you've automatically satisfied B_ — A is the tougher bar, so passing it gets B for free. (Example: branch coverage subsumes statement coverage — take every `if` both ways and you can't help but run every line.) The exam skill is almost always the _opposite_ direction: **disprove** a claimed subsumption by inventing one small program + one test suite that satisfies A yet misses B. This section is the toolkit for that.

**Key definitions:**

- **A subsumes B** ("A includes B"): for **every** program P, **every** test suite that satisfies A on P also satisfies B on P. A is then _strictly stronger_. (Note the "for every program" — a single program where A implies B is _not_ enough; it must always hold.)
- **Equivalent**: A subsumes B _and_ B subsumes A (they demand the same coverage). **Incomparable**: neither subsumes the other (each can be satisfied while missing something the other requires).
- Caution: subsumption is a _logical_ relation only — "A is stronger on paper". It does **not** guarantee A finds more real bugs in practice.

**⚠️ An example is NOT a proof.** Because "A subsumes B" is a **∀-program** claim, the two directions need opposite evidence.

**The recipe — to disprove "A subsumes B", find ONE program P + ONE suite T with: T satisfies A on P, but T does NOT satisfy B on P.**

1. Pick the obligation B requires that A does **not**.
2. **Build a tiny program** where that exact obligation can be isolated — a single extra statement, branch, def-use pair, or loop iteration A can skip.
3. **Construct the smallest suite T** meeting all of A's obligations while deliberately avoiding B's distinguishing obligation.
4. **Verify both claims explicitly**: (a) T satisfies A (enumerate A's obligations, show each met); (b) T misses ≥1 of B's obligations (name it).
5. For "no subsumption in BOTH directions" (incomparability), repeat with a **second** program/suite swapping roles.

## Counterexample library

_This is the one place every non-subsumption / incomparability in the doc is proved, each with **one program + one suite**. Other sections point here by ID (**CE1–CE6**). Template for all of them: show T satisfies A (every A-obligation met), then name the single B-obligation T misses._

**CE1 — branch ⊉ compound-condition** (equivalently, branch ⊉ "all 2ᴺ combinations").

```
if (a && b)  X;  else  Y;
```

Suite `{ (a,b)=(T,T), (T,F) }`: the decision is **True** then **False** ⇒ **full branch coverage**. But compound-condition needs all `2²=4` atom-combinations, and `(F,T)`, `(F,F)` are never tried ⇒ **branch ⊉ compound-condition.** _(Referenced from §2.)_

**CE2 — basic-condition ⇎ branch (incomparable, both directions).**

_Direction 1 — branch ⊉ basic-condition._ Program `if (a || b) X; else Y;` with suite `{ (T,F), (F,F) }`: decision **True** then **False** ⇒ full branch, yet atom **`b` is never True** ⇒ basic-condition unmet.
_Direction 2 — basic-condition ⊉ branch._ Program `if (a && b) X; else Y;` with suite `{ (T,F), (F,T) }`: each atom takes **both** T and F ⇒ basic-condition met, yet the decision is **False in both tests** (the true-branch is never taken) ⇒ branch unmet. Neither direction holds ⇒ **incomparable.** _(Referenced from §2.)_

**CE3 — statement ⇎ loop-boundary (incomparable, both directions).**

```
1 int foo(int x, int y) {
2   while (x > 0)
3     x--;
4   if (y == 0)
5     return x;
6   return y; }
```

_Direction 1 (loop-boundary adequate, NOT statement adequate):_ suite `foo(0,0)` (loop 0×), `foo(1,0)` (1×), `foo(2,0)` (>1×). All keep `y==0` ⇒ **statement 6 never executed** ⇒ loop-boundary ⊉ statement.
_Direction 2 (statement adequate, NOT loop-boundary adequate):_ suite `foo(0,0)` (loop 0×, hits line 5) + `foo(1,1)` (loop 1×, hits line 6). **Every statement** executed, but loop **never runs >1** ⇒ statement ⊉ loop-boundary. The two are **incomparable**. _(Referenced from §2.)_

**CE4 — full branch coverage ⊉ all-defs (dataflow).**

```
1 int f(int a, int b) {
2   int x = 0;        // def D1 of x
3   if (a > 0)
4     x = 1;          // def D2 of x  (overwrites D1 on this path)
5   if (b > 0)
6     print(x);       // the only use of x
7 }
```

Suite **{ (a=1,b=1), (a=-1,b=-1) }** takes both edges of each `if` ⇒ **full branch coverage**. But **D1 (`x=0`)** can reach the use only via `a≤0` (so it isn't overwritten) **and** `b>0` (so line 6 runs) — and neither test does both: the first overwrites `x` (D2), the second keeps `x=0` but skips the use. So **D1 reaches no use ⇒ all-defs fails** at 100% branch coverage ⇒ branch ⊉ all-defs. _(Referenced from §3.)_

**CE5 — all-c-uses/some-p-uses ⇎ all-p-uses/some-c-uses (incomparable, dataflow).** Reminder (textbook): a p-use of a variable in a predicate is associated with **each out-edge**, so **all-p-uses forces _both_ the T and F edge of every decision** (that's why all-p-uses ⊇ all-branches). A single path can therefore never satisfy all-p-uses. Each direction below needs its **own** program.

_Direction 1 — all-c-uses/some-p-uses ⊉ all-p-uses/some-c-uses._

```
void foo(int x, int y) {        // 1: def x, def y
  if (x > 0 && y < 0) {         // 2: p-use x,y — edges 2->3 (T), 2->4 (F)
    if (x > 10) return;         // 3: p-use x   — edges 3->5 (T), 3->6 (F)
  } else {
    print(x, y);                // 4: c-use x,y
  }
}                               // 5: return, 6: exit
```

Suite **{ 1-2-4-6 }** (one test with `x≤0`, so the outer `if` is false → `print`). The only c-uses are `x,y` at node 4, reached def-clear ⇒ **all-c-uses/some-p-uses satisfied** (x and y have c-uses, so the criterion asks no p-use of them). But all-p-uses needs _both_ edges of every predicate — `2->3`, `3->5`, `3->6` are never taken ⇒ **all-p-uses/some-c-uses fails.**

_Direction 2 — all-p-uses/some-c-uses ⊉ all-c-uses/some-p-uses_ (needs a def that gets **killed** on the paths p-use coverage happens to use):

```
void bar(int v, int w) {        // 1: def v, def w
  if (v > 0) { }                // 2: p-use v — edges 2->3 (T), 2->4 (F)
  else       { v = 1; }         // 4: v=1  → KILLS v   (node 3 = empty T-branch)
  if (w > 0) { v = 2; }         // 5: p-use w — edges 5->6 (T), 5->7 (F);  6: v=2 → KILLS v
  else       { }                // 7 = empty F-branch
  print(v);                     // 8: c-use v
}
```

Suite **{ (v>0,w>0): 1-2-3-5-6-8 , (v≤0,w≤0): 1-2-4-5-7-8 }** takes both edges of both predicates ⇒ **all-p-uses/some-c-uses satisfied** (v and w have p-uses). But the c-use of the _original_ `v` (def@1) needs a def-clear path to node 8, which exists **only** via node-2-True **and** node-5-False (`1-2-3-5-7-8`, i.e. `v>0 ∧ w≤0`) — a corner neither test hits (each test kills `v` at node 4 or 6 first) ⇒ that c-use pair is missed ⇒ **all-c-uses/some-p-uses fails.**

Both directions ⇒ **incomparable.**

**CE6 — full branch coverage ⊉ all-c-uses (dataflow).**

```
1 int f(int w, int y) {
2   int x, r;
3   if (w < 0) x = 1;  else x = 2;      // TWO defs of x (one per arm)
4   if (y < 0) r = x + 10;  else r = 99; // c-use of x ONLY on the y<0 arm
5   return r; }
```

`x` is defined on both arms of the first `if`, and has one **c-use** (`x + 10`) on the true arm of the second `if`. all-c-uses therefore has **two** obligations: _def-from-the-`w<0`-arm → the c-use_ and _def-from-the-`w≥0`-arm → the c-use_. Tests **{w=−1, y=1}** and **{w=1, y=−1}** take both T and F of each `if` ⇒ **full branch coverage**. But the first test defines `x` on the `w<0` arm and then takes `y≥0` (never reaching the c-use), while the c-use is only reached by the second test, which defined `x` on the `w≥0` arm ⇒ the pair _def-on-`w<0`-arm → c-use_ is **never exercised** ⇒ all-c-uses unmet ⇒ branch ⊉ all-c-uses.

**Exam patterns & gotchas:**

- Branch = "all-edges"; statement = "all-nodes"; decision ≡ branch.
- **Boundary-interior subsumes branch.**
- **Loop-boundary (0,1,many) is at the BASE** — incomparable with statement ([CE3](#counterexample-library)); do not confuse with boundary-interior.

**Cheat sheet (A → B means "A subsumes B", i.e. A stronger):**

STRUCTURAL hierarchy:

```
            Path  +  Boundary-Interior            (top: theoretical, often infeasible)
                       |
        +--------------+---------------+
        |              |               |
   Cyclomatic       MC/DC        LCSAJ / Compound-condition
        |              |
        +------ Branch-and-condition ------+       (= branch obligations ∪ basic-condition obligations)
              /                       \
        Branch                   Basic-condition
   (= all-edges = decision)      (INCOMPARABLE with branch — neither subsumes the
        |                         other, CE2 — so it hangs off branch-and-condition,
    Statement                     a SIBLING of branch, never below it)
   (= all-nodes)

   Loop-boundary (0,1,many) — incomparable with statement; sits at the base on its own
```

DATAFLOW hierarchy (Rapps–Weyuker "includes"); top = strongest:

```
                         All-Paths
                        /    |     \
              All-DU-Paths   |    Required k-Tuples
                   |         |          |
                All-Uses     |          |
                /       \     |          |
  All-C-Uses/      All-P-Uses/Some-C-Uses
  Some-P-Uses          /        \        |
        \             /          \       |
         \           /        All-P-Uses |
          \         /              |
          All-Defs            All-Edges (branch)
                                   |
                              All-Nodes (statement)
```

---
