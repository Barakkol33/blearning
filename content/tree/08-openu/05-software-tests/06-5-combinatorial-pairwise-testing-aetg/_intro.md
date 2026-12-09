---
source: blearning/openu-cs/software-tests/06-5-combinatorial-pairwise-testing-aetg/_index.md
---
### Plain words

Suppose a feature has several settings (parameters), each with a few possible values — say Table ∈ {Coffee, Desk, Kitchen}, Color ∈ {Brown, White, Red}, Size ∈ {Small, Medium}. Testing _every_ combination is `3×3×2 = 18` tests here, and explodes fast with more parameters. The insight behind **pairwise (2-way) testing**: most bugs are triggered by _one_ setting or the _interaction of two_ settings, rarely by three-plus at once. So we don't need every full combination — we only need every **pair** of values (from any two parameters) to appear together in _at least one_ test. That collapses the suite dramatically (often to a handful of tests) while still catching the vast majority of interaction bugs. **AETG** and **IPO/IPOG** are two algorithms that build such a small test set.

## What you're GIVEN and what you PRODUCE

- **Given:** a list of **parameters**, and for each one its **set of allowed values** (its "domain"). ⚠️ **Parameters can have any number of values, and different counts each** — e.g. P1 has 3 values, P2 has 3, P3 has 2. This is normal and the exams test it deliberately. There is **no special formula** for the multi-valued case — the mechanics below are identical; the only effect of a bigger domain is _more pairs to cover_ and _uneven pair counts_ when you count.
- **Produce:** a small set of **tests** (each test = one value chosen for _every_ parameter) such that for **every pair of parameters**, **every** combination of one value from each appears in **at least one** test.

**Key definitions.**

- **t-way / pairwise (t=2):** for every group of `t` parameters, every value-combination of those `t` appears in ≥1 test. Pairwise is the `t=2` case (every _pair_). "At least once" — it does **not** need to be balanced/equal counts.
- **Pair:** a specific (value-of-Pi, value-of-Pj) with i≠j. E.g. `(Table=Coffee, Size=Small)`. Pairs are always across **two different** parameters.
- **π (pi) = the set of pairs still _uncovered_.** This is your running checklist / bookkeeping object. The moment a test covers a pair, cross it off π. **You stop when π is empty** — every pair covered. Keeping π correct is where most exam marks are won or lost.
- **Covering array & orthogonal array — the mental model.** Picture your test set as a **table: one row per test, one column per parameter**, each cell holding a value. Both "arrays" are just names for such a table with a coverage guarantee about its columns:
  - **Covering array `CA(N; t, k, v)`** — a table of `N` rows (tests), `k` columns (parameters), each cell one of `v` values, such that: _pick any `t` columns, and every combination of their values shows up in **at least one** row._ For pairwise (`t=2`): **every pair appears ≥ 1 time** — that's the minimum we actually want. Reading the notation: `N`=#tests, `t`=strength (2 = pairwise), `k`=#parameters, `v`=#values per parameter. Its size grows only **logarithmically in the number of parameters** — why pairwise scales so well. (When parameters have _different_ value counts, people write `CA(N; t, v₁v₂…v_k)` or a "mixed-level" array; the idea is unchanged.)

  - **Orthogonal array `L_Runs(Levels^Factors)`** — the _stronger, balanced_ version: \*pick any two columns, and every combination appears **exactly the same number of times\*** (that fixed count is the array's "index", usually 1). Reading the notation `L4(2³)`: 4 **runs** (rows/tests), 3 **factors** (columns/parameters), each with 2 **levels** (values) — the `³` is the number of columns, the `2` is the values-per-column. So `L8(2⁷)` = 8 tests, 7 binary parameters.

  - **How they relate:** _every orthogonal array is also a covering array, but not vice versa._ "Appears exactly-equally" (orthogonal) is a tighter demand than "appears at least once" (covering). The price of that balance: orthogonal arrays are **rigid** — they exist only for special sizes (e.g. value counts that are prime powers, equal-sized domains) and are often **bigger** than the smallest covering array for the same job. So we usually _build_ covering arrays (via AETG/IPO); an orthogonal array is a nice ready-made table that's sometimes **handed to you as a ready-made starting set** (see "Orthogonal-array as a starting set" below).

  - **Concrete `L4(2³)`** (3 binary parameters, values 1/2):

    ```
    run  P1 P2 P3
     1    1  1  1
     2    1  2  2
     3    2  1  2
     4    2  2  1
    ```

    Check any two columns — e.g. P1 & P3: the pairs (1,1),(1,2),(2,1),(2,2) each appear **exactly once** ⇒ orthogonal (balanced). It's automatically a covering array too (each pair appears ≥ once). A covering array _only_ needs that "≥ once" — so for larger problems it can skip rows an orthogonal array would be forced to keep for balance.

  - **Covering array beats orthogonal — worked contrast (4 binary parameters).** Now take **4** binary parameters (values 0/1). Exhaustive testing = `2⁴ = 16` tests. An **orthogonal** array must have runs divisible by 4 for _every_ column-pair to be balanced, and no orthogonal array exists for 4 binary factors in 4 runs — the smallest is **L8 = 8 runs** (it actually holds up to 7 factors). But a **covering** array (each pair ≥ once, balance not required) does the job in just **5 tests**:

    ```
    run  P1 P2 P3 P4
     1    1  1  1  1
     2    1  0  0  0
     3    0  1  0  0
     4    0  0  1  0
     5    0  0  0  1
    ```

    Verify all `C(4,2)=6` column-pairs — e.g. P1&P4: (1,1) in run 1, (1,0) in run 2, (0,0) in runs 3–4, (0,1) in run 5 ⇒ all four combos present. The same holds for every other pair (each of the 6 pairs gets its 00/01/10/11 exactly as run 1 supplies the `11`, the "one-hot" runs supply the `10`/`01`, and the zero-heavy runs supply `00`). So **5 < 8 < 16**: the covering array is smaller than the orthogonal array precisely because it drops the exactly-equally-often demand and keeps only "appears at least once." (Balance costs the extra 3 rows and buys nothing for pair _coverage_.)

**AETG** (**A**utomatic **E**fficient **T**est **G**enerator) **— the recipe** _(builds one complete test at a time, greedy)_:

1. **Build π** = every pair across every parameter-pair. Count = `Σ_{i<j} |Pi|·|Pj|`. (Optional binary convention: start with all-0s / all-1s tests first and remove their pairs.)
2. **Repeat until π is empty.** Each pass builds exactly ONE new test:
3. **Pick the first (parameter, value):** the one appearing in the **most remaining pairs of π**. In practice: count, for each parameter-value, how many uncovered pairs still contain it (an "occurrence count" table), and take the max. Ties → first in listed order.
4. **Generate `m` candidate tests.** Each candidate fills the _remaining_ parameters in some **order** (given by the question, or random). `m` is a setting you choose (e.g. m=1 or m=3).
5. **Greedy per-parameter fill:** going through that candidate's order, for each next parameter choose the **value that forms the most pairs still in π with the values already fixed so far.** ⚠️ Only look **back** at already-assigned parameters, never ahead. Ties → first value. _(Multi-valued changes nothing here — you simply have more values to try; count each and take the max.)_
6. **Score each finished candidate** = total pairs in π it covers (re-count over the _whole_ test).
7. **Keep the max-score candidate** (ties → first); add it as a test, remove all its pairs from π. Back to step 2.

**Sub-skill: "list all pairs to add when extending to a new parameter"** (a very common AETG/IPO sub-question). "You already have a pairwise set covering P1, P2; now add a new parameter P3 — list all pairs that must be covered." **Answer = only the pairs that involve the new parameter** (the P1–P2 pairs are already done, don't re-list them). That is: every value of P3 × every value of each existing parameter.

**Formula:** pairs to add = `Σ over each existing Pj of ( |Pj| × |P3| )`.
**Example (multi-valued):** P1={Coffee,Desk} (2), P2={Brown,White,Red} (3), new P3={S,M,L} (3) → P1×P3 = `2×3 = 6` pairs + P2×P3 = `3×3 = 9` pairs = **15 pairs** to add.

⚠️ **This counts _pairs_, not _tests_.** All 15 are distinct (P1×P3 pairs use P1's values, P2×P3 pairs use P2's values — nothing overlaps), so you can't lower the 15. But the number of _tests_ needed is far smaller, because **one test covers several pairs at once**: a row `(Coffee, Brown, S)` knocks out `(Coffee,S)` _and_ `(Brown,S)` together. That reuse is exactly what IPO horizontal growth does — append a P3 value to an existing row and it covers one P1×P3 pair and one P2×P3 pair simultaneously.

**IPO** (**I**n-**P**arameter-**O**rder; the _t_-way generalization is **IPOG**, IPO-**G**eneral) **— the recipe** _(adds one parameter at a time; deterministic)_:

The core idea: start with a table that's already pairwise-correct for the **first two** parameters, then bring in each new parameter one at a time. Adding a parameter is done in two moves — **grow the table sideways** (widen the rows you already have) first, and only if that leaves pairs uncovered, **grow it downward** (add new rows). Sideways is free coverage (no new tests); downward is the last resort.

1. **Initialization:** write out the **full** cross-product of the first two parameters — every `(P1-value, P2-value)` combination, one per row. (With only two parameters each row _is_ a pair, so there's no way to do fewer; this is `|P1|×|P2|` rows.)
2. **For each next parameter Pᵢ (P3, then P4, …):**
   - **a. Build π** = all the new pairs this parameter introduces = every `(value of an earlier parameter Pj, value of Pᵢ)` — exactly the "pairs involving the new parameter" from the sub-skill above. (Earlier parameters are already mutually covered; only pairs _touching Pᵢ_ are new.)
   - **b. Horizontal (sideways) growth — widen existing rows, add NO new rows.** Go down the existing rows top to bottom and **append one Pᵢ-value to each**. For a given row, appending value `b` covers, in one shot, the pair of `b` with _every_ earlier parameter's value already in that row — so pick the `b` that covers the **most pairs still in π** (ties → first listed value). Cross those pairs off π before moving to the next row. You have exactly as many rows as before, so at most `#rows` distinct Pᵢ-values get placed here; if Pᵢ has more values (or more pairs than rows can absorb), some pairs are left for step c.
   - **c. Vertical (downward) growth — add new rows for the leftovers.** Any pair still in π after horizontal growth needs a fresh row. For each leftover pair `(Pj=a, Pᵢ=b)`: **first try to reuse** an existing vertical-growth row — one whose Pj slot is already `a` **or** blank _and_ whose Pᵢ slot is already `b` **or** blank — and fill in its blanks. **Only if none fits, add a brand-new row** with `Pj=a`, `Pᵢ=b`, and **`*` (don't-care = "any value")** in every other column. Reusing rows before adding new ones is what keeps the suite small.
   - **d.** Replace any leftover `*` with any valid value, then move on to the next parameter Pᵢ₊₁ (its horizontal growth now runs over _all_ rows, including the ones vertical growth just added).

**Worked example A — multi-valued AETG, m=2 (uneven domains, full run).** P1={C,D} (2), P2={B,W,R} (3), P3={S,M} (2). Conventions (state them): **first pick** = the (param,value) in the **most uncovered pairs**; then build **m=2 candidates**, each filling the remaining two parameters in a different **order**, choosing each value greedily (**most new pairs with the values already fixed, looking back only**); **keep the higher-scoring candidate**. All ties (first pick, value, candidate) → **first-listed**. _(With 3 parameters the two leftover parameters have only `2!=2` orders, so **m=2 is the maximum** here — it exhausts the candidate diversity; see "How large can m be?" below.)_

**Build π** — `|P1||P2| + |P1||P3| + |P2||P3| = 6+4+6 = 16` pairs:

```
P1P2: (C,B)(C,W)(C,R)(D,B)(D,W)(D,R)   P1P3: (C,S)(C,M)(D,S)(D,M)   P2P3: (B,S)(B,M)(W,S)(W,M)(R,S)(R,M)
```

_Test 1._ first pick **P1=C** (C/D/S/M each in 5 pairs; tie → C).

- **Cand 1** — order P2→P3: P2 (B/W/R each +1 → tie → **B**), P3 with (C,B) (S,M each +2 → tie → **S**) ⇒ **(C,B,S)**, covers **3**.
- **Cand 2** — order P3→P2: P3 (S,M each +1 → **S**), P2 with (C,S) (each +2 → **B**) ⇒ **(C,B,S)**, covers **3**.
- Both 3 → keep **(C,B,S)**. π − (C,B),(C,S),(B,S) → **13 left**.

_Test 2._ first pick **P1=D** (D,M each in 5; tie → first parameter → D).

- **Cand 1** — P2→P3: P2 (each +1 → **B**), P3 with (D,B) (S +1; M +2 [(D,M)+(B,M)] → **M**) ⇒ **(D,B,M)**, covers **3**.
- **Cand 2** — P3→P2: P3 (S,M each +1 → **S**), P2 with (D,S) (B +1; W +2; R +2 → tie → **W**) ⇒ **(D,W,S)**, covers **3**.
- Tie 3–3 → keep first ⇒ **(D,B,M)**. π − (D,B),(D,M),(B,M) → **10 left**.

_Test 3._ first pick **P2=W** (W,R each in 4; tie → W).

- **Cand 1** — P1→P3: P1 (C,D each +1 → **C**), P3 with (C,W) (S +1; M +2 → **M**) ⇒ **(C,W,M)**, covers **3**.
- **Cand 2** — P3→P1: P3 (S,M each +1 → **S**), P1 with (W,S) (C +1; D +2 [(D,W)+(D,S)] → **D**) ⇒ **(D,W,S)**, covers **3**.
- Tie → keep first ⇒ **(C,W,M)**. π − (C,W),(C,M),(W,M) → **7 left**: P1P2:(C,R)(D,W)(D,R) · P1P3:(D,S) · P2P3:(W,S)(R,S)(R,M).

_Test 4 — where m=2 pays off._ first pick **P2=R** (in 4).

- **Cand 1** — P1→P3: P1 (C,D each +1 → **C**), P3 with (C,R) (S +1; M +1 → tie → **S**) ⇒ **(C,R,S)**, covers **2**.
- **Cand 2** — P3→P1: P3 (S,M each +1 → **S**), P1 with (R,S) (C +1; D +2 [(D,R)+(D,S)] → **D**) ⇒ **(D,R,S)**, covers **3**.
- **Cand 2 wins, 3 > 2** ⇒ keep **(D,R,S)**. π − (D,R),(R,S),(D,S) → **4 left**: P1P2:(C,R)(D,W) · P2P3:(W,S)(R,M). _(m=1, filling in index order, would have taken (C,R,S) and cleared one fewer pair — exactly why m>1 helps.)_

_Test 5._ first pick **P2=W** (in 2).

- **Cand 1** — P1→P3: P1 (C +0, D +1 → **D**), P3 with (D,W) (S +1 [(W,S)]; M +0 → **S**) ⇒ **(D,W,S)**, covers **2**.
- **Cand 2** — P3→P1: P3 (S +1, M +0 → **S**), P1 (D +1 → **D**) ⇒ **(D,W,S)**, covers **2**.
- Both 2 → keep **(D,W,S)**. π − (D,W),(W,S) → **2 left**: P1P2:(C,R) · P2P3:(R,M).

_Test 6._ first pick **P2=R** (in 2).

- **Cand 1** — P1→P3: P1 (C +1 → **C**), P3 (M +1 → **M**) ⇒ **(C,R,M)**, covers **2**.
- **Cand 2** — P3→P1: same ⇒ **(C,R,M)**, covers **2**.
- keep **(C,R,M)**. π **empty**.

**Answer — 6 tests** (vs `2×3×2 = 12` exhaustive): `(C,B,S), (D,B,M), (C,W,M), (D,R,S), (D,W,S), (C,R,M)` — all 16 pairs covered ✓. The **candidate step** is what separates AETG from IPO: at each test you try `m` fill orders and keep the one covering the most new pairs (Test 4 shows a different order winning).

### How large can m be?

`m` (number of candidates) is bounded by how many **distinct** candidates exist. All candidates share the same **first pick** and differ only in the **order of the remaining `k−1` parameters** — so there are at most **`(k−1)!`** distinct candidates.

**Worked example B — IPOG (full trace: init → horizontal → vertical).** Three parameters: P1={1,2}, P2={1,2}, P3={1,2,3}. (P3 has 3 values, so horizontal growth _can't_ place them all in the 4 existing rows — that's what forces vertical growth, the part exams love to test.)

**Step 1 — Initialize** with the P1×P2 cross-product (4 rows):

```
row  P1 P2
 1    1  1
 2    1  2
 3    2  1
 4    2  2
```

**Step 2 — Add P3.** π = the 12 pairs touching P3: P1×P3 = (1,1)(1,2)(1,3)(2,1)(2,2)(2,3) and P2×P3 = (1,1)(1,2)(1,3)(2,1)(2,2)(2,3) _(read each as (Pj-value, P3-value))_.

**2b — Horizontal growth** (append a P3 value to each existing row; pick the value covering the most still-uncovered pairs, counting against **both** P1 and P2 in that row):

| row | P1 P2 | try P3=1                      | P3=2                  | P3=3 | pick              | pairs removed from π |
| --- | ----- | ----------------------------- | --------------------- | ---- | ----------------- | -------------------- |
| 1   | 1 1   | (P1:1,P3:1)+(P2:1,P3:1)=**2** | 2                     | 2    | **1** (tie→first) | (1,1)ₚ₁, (1,1)ₚ₂     |
| 2   | 1 2   | 1                             | (1,2)ₚ₁+(2,2)ₚ₂=**2** | 2    | **2**             | (1,2)ₚ₁, (2,2)ₚ₂     |
| 3   | 2 1   | 1                             | (2,2)ₚ₁+(1,2)ₚ₂=**2** | 2    | **2**             | (2,2)ₚ₁, (1,2)ₚ₂     |
| 4   | 2 2   | (2,1)ₚ₁+(2,1)ₚ₂=**2**         | 0                     | 2    | **1** (tie→first) | (2,1)ₚ₁, (2,1)ₚ₂     |

Rows after horizontal growth, and what's **left in π** (4 pairs — all the P3=3 pairs, since value 3 never got placed):

```
1  1  1        π left = { (P1:1,P3:3), (P1:2,P3:3),
1  2  2                   (P2:1,P3:3), (P2:2,P3:3) }
2  1  2
2  2  1
```

**2c — Vertical growth** (each leftover pair needs a row; reuse a `*` row before adding a new one):

- `(P1=1,P3=3)` → no rows yet, add **row 5 = (1, \*, 3)**.
- `(P2=1,P3=3)` → row 5 has P2=`*` and P3=3 already ⇒ **fill the blank**: row 5 = (1, **1**, 3).
- `(P1=2,P3=3)` → row 5 has P1=1 (fixed, ≠2), can't reuse ⇒ add **row 6 = (2, \*, 3)**.
- `(P2=2,P3=3)` → row 6 has P2=`*` and P3=3 ⇒ fill: row 6 = (2, **2**, 3).

π is now empty. **Final suite — 6 tests** (vs `2×2×3 = 12` exhaustive):

```
row  P1 P2 P3
 1    1  1  1
 2    1  2  2
 3    2  1  2
 4    2  2  1
 5    1  1  3
 6    2  2  3
```

Sanity-check one pair-type: P2×P3 → (1,1) r1, (2,2) r2, (1,2) r3, (2,1) r4, (1,3) r5, (2,3) r6 ⇒ all six present. ✓ The two takeaways: horizontal growth did the bulk of the work "for free" (no new rows for values 1 & 2), and vertical growth added the minimum rows for value 3, **reusing row 5 before opening row 6**.

**Special-parameter twists** (recurring "adapt the algorithm" sub-questions):

- **Fault-prone parameter — "each value of P3 must appear ≥ twice with every other value":** change π construction — **put every pair that involves P3 into π twice**; leave the other pairs at multiplicity one. Run growth/greedy normally, but **remove only ONE copy** of a doubled pair each time a test covers it — so the pair must be covered twice before it leaves π. (Works for both IPO and AETG).
- **Critical parameter — "(P2,1) must appear in ≥ 75% of tests":** this is a _frequency_ constraint, not a pair constraint, so **don't fiddle with π counts** (you don't know the final test count in advance). Instead, in AETG: when choosing the first (param,value) of each new test, if (P2,1) is currently in < 75% of tests so far, **force-select it**; and after all pairs are covered, keep **adding redundant tests containing (P2,1)** until the 75% threshold is met.
- **Orthogonal-array as a starting set:** if you're handed an orthogonal array (or any set of prebuilt tests), use it as the **starting tests**: build the full pair list, **strike out every pair those starting tests already cover**, then run AETG/IPO only on what's left → far fewer iterations.
  - **Seed IPO with an `Lₙ(2^(k-2))` OA** : an OA is already a minimal pairwise-covering set for the parameters it contains, so `Lₙ(2^(k-2))` gives you `n` rows that **already cover all pairs among `k-2` of the `k` boolean parameters — for free**. So instead of IPO's usual Step 1 (start from the full `P1×P2` cross-product), **use the OA's `n` rows as the initial test set**, then run IPO's parameter-addition (**horizontal → vertical growth**) for the remaining `k-(k-2)=2` parameters — building π from **only the pairs that involve those 2 new parameters** (the OA already covers the rest). You skip covering the first `k-2` parameters entirely.

**⚠️ Why you can't just _duplicate_ an OA's columns to fake more parameters** (a classic "why doesn't this work?"). Tempting shortcut: you have `L4(2³)` covering 3 parameters and you want 6, so you copy the 3 columns to the right (P4:=P1, P5:=P2, P6:=P3):

```
run  P1 P2 P3 | P4 P5 P6      (P4=P1, P5=P2, P6=P3)
 1    1  1  1 |  1  1  1
 2    1  2  2 |  1  2  2
 3    2  1  2 |  2  1  2
 4    2  2  1 |  2  2  1
```

The trap is the pair **between a column and its own clone** — e.g. P1 & P4. Because P4 is _identical_ to P1 in every row, that column-pair only ever shows the **matching** values `(1,1)` and `(2,2)`; the **mismatched** pairs `(1,2)` and `(2,1)` can **never** appear. So pairwise coverage is broken for P1–P4, P2–P5, and P3–P6. (Cross pairs like P1–P5 are fine — they're just the original P1–P2 pairs again.) Duplication buys columns but not coverage; you must genuinely extend the array (add the missing pairs via AETG/IPO), not clone it.

**Exam patterns & gotchas.**

- **m=1 vs m=3:** larger `m` → more candidates per step → **fewer total tests** but **more computation**. m=1 is fast but yields a bigger suite. AETG is **non-deterministic** (random orders); IPOG is **deterministic**.

**Cheat sheet — AETG vs IPOG:**

|                     | **AETG**                                       | **IPO / IPOG**                       |
| ------------------- | ---------------------------------------------- | ------------------------------------ |
| Unit added per step | one complete test                              | one parameter                        |
| Strategy            | greedy, m candidates, keep best                | init → horizontal → vertical growth  |
| Determinism         | non-deterministic                              | deterministic                        |
| Complexity          | higher                                         | lower                                |
| Flexibility         | —                                              | extend existing set; `*` don't-cares |
| Setting             | m = #candidates (bigger → fewer tests, slower) | —                                    |

---
