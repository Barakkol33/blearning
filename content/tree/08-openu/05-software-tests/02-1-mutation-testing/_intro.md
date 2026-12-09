---
source: blearning/openu-cs/software-tests/02-1-mutation-testing/_index.md
---
### Plain words

Mutation testing checks _how good your tests are_ (not the program). The idea: deliberately break the program in tiny ways — each broken copy is a **mutant** — then see whether your test suite notices. A good suite should fail on a broken program. If a mutant slips through with all tests still passing, your tests have a blind spot. Think of it as "planting bugs on purpose to check that your bug-detector actually detects."

**Key definitions:**

- **Mutant** — a copy of program `P` with _one_ small, still-compilable change, written `Pᵢ`. "Syntactically-valid change" just means the edit still compiles/runs (you can't test a program that won't build). Examples: swap an operator (`>` → `>=`, `+` → `-`), or change a boundary. One mutant = one tiny change.
- **Killed (dead) mutant** — at least one test in your suite `T` gives a _different output_ on the mutant `Pᵢ` than on the original `P`. That difference is the test "catching" the planted bug. **Survived** — no test noticed the change (all tests give the same result on `Pᵢ` as on `P`). Surviving mutants point at weak spots in your tests.
- **Equivalent mutant** — the change happens to make _no difference at all_: `Pᵢ` and `P` behave identically on _every possible input_ (e.g. rewriting `a*b` as `b*a`). No test can ever kill it because there is nothing to catch — it's not really a different program. Deciding in general whether two programs always agree is **undecidable** ("undecidable" = no algorithm can answer it correctly for every case; you must argue each one by hand).
- **Mutation score** = `100 × D / (N − E)` — D = killed, N = total mutants, E = equivalent. It's the percentage of _killable_ mutants your suite actually killed. Equivalents are removed from the **denominator** (they were never killable, so counting them would unfairly punish the suite), and never counted as killed. Higher score = stronger test suite.
- **Competent-programmer hypothesis** — the assumption that real programmers write _almost_-correct code, so real bugs are small slips (a wrong operator, an off-by-one), not wild rewrites. **Coupling effect** — the observation that tests catching these small planted bugs also tend to catch bigger, more complex bugs. Together these justify why testing with _single_ tiny changes is worthwhile.
- A mutant survives if **either**: (1) no test even executes the mutated line, **or** (2) a test runs the line but the final _output_ comes out the same anyway (this case includes equivalent mutants). "iff" = "if and only if".

**The recipe (per mutant):**

0. **Precondition:** run the suite `T` against the original `P` first — every test must pass. A failing test means **fix `P` and retest**, not a killed mutant. The whole process iterates: after adding tests, re-run until the score clears the chosen threshold.
1. **Locate** the mutated line and the exact change (e.g. `>` → `>=`).
2. **Find a reaching input** — an input that (a) actually runs the mutated line, AND (b) makes the mutated expression compute a different value there than the original would. Step (b) is called **infection**: the internal state is now "infected" (wrong) at that point. Just running the line isn't enough; the value has to actually diverge.
3. **Propagate:** an infected internal value is useless unless it changes what the program finally _outputs/returns_ — that's **propagation** (the wrong value has to travel out to where a test can see it). Check the return value / output actually differs for that input. If for _every_ input the output stays identical → the change never shows ⇒ **equivalent** (add to E). Otherwise it is **killable**.
4. **Killed?** A mutant is killed iff the _existing_ test suite contains an input from step 2/3 whose asserted value now mismatches. If none → it **survives**.
5. **Count:** N = total mutants, E = equivalents, D = killed.
6. **Score** = `100·D/(N−E)`.
7. **To reach 100%:** for each surviving non-equivalent mutant, add a test whose input flips the mutated expression's outcome AND whose assertion checks the differing result. Boundary-adjacent inputs (the two values straddling a comparison) kill the most mutants per test.

**Worked example — one function, one test, four mutants.** (`foo(x) = 2x` if `x<0`, else `x`.)

```java
int foo(int x) {
2:  int y = 0;
3:  if (x < 0)          // C1
4:    y = -x;
5:  else
6:    y = x;
7:  if (x < 0)          // C2
8:    y = 2 * x;        // overwrites y when x<0
9:  return y;
}
```

The suite is a **single** test: `assertEquals(-2, foo(-1))` (passes on the original: `x=-1` → line4 `y=1`, then line8 `y=-2`). Four mutants, applied one at a time:

| #   | mutator                          | change         | on `foo(-1)`       | verdict            |
| --- | -------------------------------- | -------------- | ------------------ | ------------------ |
| M1  | `CONDITIONALS_BOUNDARY` (line 3) | `x<0` → `x<=0` | `-2` (same)        | **equivalent**     |
| M2  | `MATH` (line 8)                  | `2*x` → `2/x`  | `2/-1 = -2` (same) | killable, survives |
| M3  | `INVERT_NEGS` (line 4)           | `y=-x` → `y=x` | `-2` (same)        | **equivalent**     |
| M4  | `NEGATE_CONDITIONALS` (line 3)   | `x<0` → `x>=0` | `-2` (same)        | killable, survives |

- **Which are killed by the test? None — all 4 survive** (each computes `-2` on `x=-1`, matching the assertion). M2 survives only by luck: `2*(-1)` and `2/(-1)` both equal `-2`.
- **Which are equivalent?**
  - **M1** — `x<0` vs `x<=0` differ only at `x=0`; there original takes the else (`y=0`) and the mutant takes `y=-0=0` — same output. No input distinguishes them.
  - **M3** — line 4 runs only when `x<0`, but then line 8 (`x<0` true) **overwrites** `y=2*x`, so line 4's value is **dead**; changing `-x`→`x` never reaches the output.
- **Coverage of the one test?** `foo(-1)` only ever takes the `x<0` path, so the **else (line 6) never runs** ⇒ statement coverage < 100%, and each `if` takes only its True edge ⇒ **branch coverage = 2/4 = 50%**. (Full coverage still wouldn't kill the equivalents — the weak-oracle point.)
- **Score:** killed `D=0`, total `N=4`, equivalent `E=2` ⇒ `100·D/(N−E) = 0/(4−2) =` **0%**.
- **Add tests to kill the two killable ones → 100%:**
  - `assertEquals(-4, foo(-2))` **kills M2** (`2*-2=-4` ≠ `2/-2=-1`).
  - `assertEquals(3, foo(3))` **kills M4** (original `3` ≠ mutant `-3`) — and this hits the else branch, fixing coverage too.
  - Leave M1, M3 alone (equivalent — unkillable). New score `2/(4−2) =` **100%**.

**Exam patterns & gotchas:**

- **Score formula:** memorize `100·D/(N−E)`. Equivalents leave the denominator; they are NOT killed.
- **Branch coverage ≠ mutants all killed:** 100% branch coverage does NOT guarantee killing all `CONDITIONALS_BOUNDARY` mutants — you cover both branches without testing the _boundary value_ that distinguishes `>` from `>=`. Counterexample: `if(x>0)` tested with x=5 and x=−5 covers both branches, but x=0 (where `>` vs `>=` differ) is never tried → the mutant survives.
- **Writing a surviving mutant on purpose:** pick a comparison, test only inputs _far_ from the boundary so the boundary swap doesn't change any asserted result.

**Cheat sheet — Pitest DEFAULT mutators** _(this is the group the exam draws from — memorize these; the exam really only uses the first three)_:

| Mutator (NAME)                                      | What it does                                           | Example                              |
| --------------------------------------------------- | ------------------------------------------------------ | ------------------------------------ |
| **Conditionals Boundary** (`CONDITIONALS_BOUNDARY`) | `<`↔`<=`, `>`↔`>=`                                     | `a<b` → `a<=b`                       |
| **Negate Conditionals** (`NEGATE_CONDITIONALS`)     | flip the whole relational op                           | `==`→`!=`, `>`→`<=`, `>=`→`<`        |
| **Math** (`MATH`)                                   | swap arithmetic op                                     | `*`→`/`, `+`→`-`, `%`→`*`, `<<`→`>>` |
| **Increments** (`INCREMENTS`)                       | `++`↔`--`                                              |                                      |
| **Invert Negatives** (`INVERT_NEGS`)                | `-x` → `x`                                             |                                      |
| **Return Values**                                   | mutate returns: `true`↔`false`, `0`→`1`, non-null→null | see version note below               |
| **Void Method Calls** (`VOID_METHOD_CALLS`)         | delete a void call                                     |                                      |

Exact boundary table (memorize): `<→<=`, `<=→<`, `>→>=`, `>=→>`.
Exact negate table: `==→!=`, `!=→==`, `<=→>`, `>=→<`, `<→>=`, `>→<=`.

---
