---
source: blearning/openu-cs/software-tests/08-7-concolic-testing-dart-cute/_index.md
---
### Plain words

Pure symbolic execution (§6) breaks down when the maths gets too hard for the solver — a non-linear formula, a function whose source you don't have, a messy pointer. Concolic testing fixes this by running the program on **real inputs and symbols at the same time** ("**conc**rete + symb**olic**" = concolic). It keeps the symbolic PC to reason about paths, but whenever the solver gets stuck it just plugs in the _actual concrete value_ from the real run and moves on. To reach a new path it takes the last branch condition and flips it, then asks the solver for an input satisfying the flipped condition — repeat until you hit the target (e.g. ERROR).

**Key definitions.**

- **Concolic = concrete + symbolic, side by side.** The real (concrete) values keep the program running; the symbolic side reasons about paths. When the solver can't cope (an opaque/non-linear function, a pointer), you **fall back to the concrete value** instead of getting stuck.
- **DART (Directed Automated Random Testing)** — start from random inputs, record the branch conditions hit, then negate them one at a time to steer execution down not-yet-taken paths. For a black-box function it just substitutes the concrete number the function actually returned.
- **CUTE (Concolic Unit Testing Engine)** — extends this to pointers and dynamic data structures (linked lists, trees) using **logical addresses**: rather than reasoning about raw memory addresses (which change run to run), it treats "same value ⇒ same logical location". NULL tests become symbolic constraints like `P==NULL`, `PN==NULL`.
- **Pointer symbol notation** (how a pointer chain maps to symbols): `p→P`, `p->v→PV` (the value field), `p->next→PN` (the next pointer), `p->next->v→PNV`, `p->next->next→PNN`, … — i.e. append a letter per field you follow.

**The recipe — columns `line | concrete state | PV (symbolic) | PC`:**

1. **Pick initial input** —
   - **Linked-list / int-from-zero:** first random int starts at **0**, increment by 1 until the PC holds; pointers start `NULL`.
   - Usually you are told which inital values to choose.
2. **Run the table:** concrete column = real values / data-structure graph; PV = symbols; PC appends each branch constraint with `/\`, mark `(True)/(False)`. Black-box `result = f(x)`: PV gets token `THIRD_PARTY_FUNCTION`; concrete column gets the _actual computed number_.
3. **Report:** concrete input, concrete output, symbolic PC.
4. **Negate the last branch constraint**, solve for next input (increment int from 0 until PC holds; grow list by one cell when `->next != NULL` needed).
5. **Repeat until ERROR.** Linked-list NULL-check ⇒ **4 iterations**; black-box equality ⇒ **2 tables**.

**Worked example A — CUTE, linked list, start ints at 0 (full 4-iteration walk-through).**

```
void bar(cell* p){
1:  if (p == NULL || p->next == NULL) return;
2:  if (p->v > p->next->v) ERROR;
}
```

Pointer symbols: `p→P`, `p->v→PV`, `p->next→PN`, `p->next->v→PNV`. Each iteration: pick the input, run the table, read off output, then **negate the last branch constraint** to derive the next input.

**Iteration 1** — Input: `p = NULL` (pointers start NULL).

| line  | concrete state                                                       | PV (symbolic) | PC                          |
| ----- | -------------------------------------------------------------------- | ------------- | --------------------------- |
| entry | `p = NULL`                                                           | `p→P`         | —                           |
| 1     | `p==NULL` → **true** (`\|\|` short-circuits, 2nd atom not evaluated) | —             | `P == NULL` (True) → return |

Output: **returns normally, no ERROR.** &nbsp; **Negate** `P == NULL` (True) → `P != NULL` ⇒ next input needs a non-null pointer → build a **1-cell** list.

**Iteration 2** — Input: `p = [v=0] → NULL` (1 cell).

| line  | concrete state                                        | PV (symbolic)              | PC                                        |
| ----- | ----------------------------------------------------- | -------------------------- | ----------------------------------------- |
| entry | `p = [0]→NULL`                                        | `p→P, p->v→PV, p->next→PN` | `P != NULL` (carried from the flip)       |
| 1     | `p==NULL` false; `p->next==NULL` **true** → cond true | —                          | `P != NULL /\ PN == NULL` (True) → return |

Output: **returns normally, no ERROR.** &nbsp; **Negate** `PN == NULL` (True) → `PN != NULL` ⇒ next input needs a non-null `next` → grow to a **2-cell** list.

**Iteration 3** — Input: `p = [v=0] → [v=0] → NULL` (2 cells, values from 0).

| line  | concrete state                                     | PV (symbolic)       | PC                                  |
| ----- | -------------------------------------------------- | ------------------- | ----------------------------------- |
| entry | `p = [0]→[0]→NULL`                                 | `…, p->next->v→PNV` | `P != NULL /\ PN != NULL` (carried) |
| 1     | false `\|\|` false → **fall through**              | —                   | `P != NULL /\ PN != NULL` (False)   |
| 2     | `p->v > p->next->v` → `0 > 0` **false** → no ERROR | —                   | `… /\ PV > PNV` (False) → return    |

Output: **returns normally, no ERROR.** &nbsp; **Negate** `PV > PNV` (False) → `PV > PNV` (True) ⇒ need the first value bigger: increment to `PV=1, PNV=0`.

**Iteration 4** — Input: `p = [v=1] → [v=0] → NULL`.

| line  | concrete state                    | PV (symbolic) | PC                                                       |
| ----- | --------------------------------- | ------------- | -------------------------------------------------------- |
| entry | `p = [1]→[0]→NULL`                | as above      | `P != NULL /\ PN != NULL` (carried)                      |
| 1     | false `\|\|` false → fall through | —             | `P != NULL /\ PN != NULL` (False)                        |
| 2     | `1 > 0` **true** → **ERROR**      | —             | `P != NULL /\ PN != NULL /\ PV > PNV` (True) → **ERROR** |

Output: **ERROR reached.** &nbsp; **Final PC:** `P != NULL /\ PN != NULL /\ PV > PNV`; **input that triggers it:** the 2-cell list `[1]→[0]`.

**Worked example B — black-box `thirdPartyFunction`, start x=y=1 (full 2-table walk-through).**

```
computeResult(x, y){
1:  result = thirdPartyFunction(x);   // hidden: f(x) = 600x³ + 700x² + 900x + 8
2:  if (result == y) ERROR;
3:  return result;
}
```

Symbols `x→X, y→Y`; `result` gets the opaque token `THIRD_PARTY_FUNCTION` because the solver can't see inside `f`.

**Table 1** — Input: `x = 1, y = 1`.

| line  | concrete state                          | PV (symbolic)                 | PC                                  |
| ----- | --------------------------------------- | ----------------------------- | ----------------------------------- |
| entry | `x=1, y=1`                              | `x→X, y→Y`                    | —                                   |
| 1     | engine runs `f(1)=2208` → `result=2208` | `result→THIRD_PARTY_FUNCTION` | —                                   |
| 2     | `2208 == 1` **false** → no ERROR        | —                             | `THIRD_PARTY_FUNCTION != Y` (False) |
| 3     | `return 2208`                           | —                             | —                                   |

Output: **returns 2208, no ERROR.** &nbsp; **Negate** `THIRD_PARTY_FUNCTION != Y` → `THIRD_PARTY_FUNCTION == Y`. The solver can't invert `f`, so **reuse the concrete output**: keep `x=1` (so `result` stays 2208) and set `y = 2208`.

**Table 2** — Input: `x = 1, y = 2208`.

| line  | concrete state                      | PV (symbolic)                 | PC                                             |
| ----- | ----------------------------------- | ----------------------------- | ---------------------------------------------- |
| entry | `x=1, y=2208`                       | `x→X, y→Y`                    | —                                              |
| 1     | `f(1)=2208` → `result=2208`         | `result→THIRD_PARTY_FUNCTION` | —                                              |
| 2     | `2208 == 2208` **true** → **ERROR** | —                             | `THIRD_PARTY_FUNCTION == Y` (True) → **ERROR** |

Output: **ERROR reached.** &nbsp; **Input that triggers it:** `(x=1, y=2208)`.

**Exam patterns & gotchas.**

- **Basic-condition denominator** = `2 × #atomic conditions`. `bar` has 3 atoms ⇒ **6**.
- **"Can you get full branch coverage _without_ full basic-condition coverage?"** (a common yes/no sub-question) — **yes**, because of short-circuiting. In `if (p==NULL || p->next==NULL)`: a test with `p==NULL` takes the true branch (and `p->next==NULL` is never even evaluated, thanks to `||` stopping early); a test with a full 2-cell list takes the false branch. Both branches are now covered, yet the atom `p->next==NULL` was never made true on its own ⇒ basic-condition coverage is still incomplete.
- **Iterations:** NULL-check list ⇒ 4; black-box equality ⇒ 2 tables. (4 is the suggested count; other counts can be acceptable.)
- **Black-box/non-linear:** keep a symbolic token, fill concrete column with the real value, and reuse that concrete value as the next input when inverting. Never algebraically solve the opaque function.
- **Choose the initial input by convention:** 0-and-increment for lists, 1 for black-box; pointers start NULL.
- Always **negate the last constraint** (not an earlier one); grow the structure by one node when the negated constraint needs a non-null `next`.
- **Negation is per _atomic predicate actually evaluated_, never the whole source `&&`/`||`.** Concolic instruments individual conditional statements, and short-circuit means an un-evaluated operand is **not** in the PC. So for `if (p==NULL || p->next==NULL)` with `p=NULL`: only `P==NULL` (true) is recorded (the `||` stops early, so `p->next==NULL` isn't evaluated) — the next run negates **just `P==NULL` → `P!=NULL`**, not the whole condition. (This is why `bar()` needs 4 iterations: the atoms `P==NULL`, then `PN==NULL`, then `PV>PNV` are peeled one run at a time. Refs: DART & CUTE papers — path constraint = conjunction of executed predicates, negate one conjunct.)

**Cheat sheet.**

- Columns `line | concrete | PV | PC`. `/\` conj, `||` disj, mark `(True)/(False)`.
- Pointer symbols `P, PV, PN, PNV, PNN, …`; black-box token `THIRD_PARTY_FUNCTION`.
- Per iteration write: concrete input, concrete output, symbolic PC, how next input is chosen.
- Random ints start **0** (lists) or **1** (black-box); pointers NULL; iterate negate→resolve until ERROR.
- Basic-condition denominator = `2 × #atomic conditions`.

---
