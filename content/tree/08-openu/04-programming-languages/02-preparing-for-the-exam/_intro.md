---
source: blearning/openu-cs/programming-languages/02-preparing-for-the-exam/_index.md
---
The exam is reference-limited (**course book + study guide only**) and has three questions in two
flavours — feature development and type systems:

- Questions that deal with implementing changes in different languages ​​and a question about type systems.
- The permitted reference material: Course book + study guide only
- Question 1 - Chapter 3 - LET or PROC
- Question 2 - Chapter 4 - IMPLICIT-REFS or EXPLICIT-REFS (note: EXPLICIT-REFS has rarely ever appeared).
- Question 3 - Chapter 7 - Algorithm for type-checking a program
- Resources for practicing for the exam:
  - Sample exercises in the study guide, including full solutions on the course website.
  - Exercises in the body of the book. From simple to complex level exercises (marked with asterisks).
  - Past tests

## Part 1 — Features Development (questions 1 & 2)

Questions 1 and 2 ask you to _implement a change_ to a language: Q1 over Chapter 3 (LET / PROC) and
Q2 over Chapter 4 (EXPLICIT-REFS / IMPLICIT-REFS). The [Important](#important) section below is the
toolkit, in working order: a **feature overview**, then **writing the grammar**, then **writing the
interpreter** (with the full branch SDK). Worked feature diffs are catalogued in [[features|features.md]].

### Important

The core you must be fluent in for Q1–Q2, in the order you actually work: understand the new
construct, write its **grammar**, then write its **interpreter**.

#### 1. Feature overview

Q1 extends a Chapter-3 language (LET / PROC), Q2 a Chapter-4 one (EXPLICIT-REFS / IMPLICIT-REFS). A
feature is a **delta across files, usually these**:

- **`lang.scm`** — a grammar production (rarely a lexer rule); SLLGen auto-generates the matching `*-exp` AST node.
- **`interp.scm`** — a `cases` branch in `value-of` for that node.
- **`data-structures.scm`** — a new `expval` variant **only if** the feature introduces a new _kind_ of value
  (a list, a closure with extra state, …); otherwise reuse `num-val`/`bool-val`.
  - Note: if the new expval has multiple members, it usually helps to define a new datatype as well.

Every branch has the same shape — **unwrap → compute → re-wrap**: `value-of` each sub-expression,
`expval->…` it to a raw Scheme value, compute in Scheme, then wrap the result back in `num-val`/`bool-val`/…
so the branch returns an `ExpVal`. (A field that's already a raw `symbol`/`number` — like `var` in `let-exp` —
is used as-is.)

**The whole drill — `pair(e1, e2)` and `fst(p)`** (this one introduces a new `expval`):

1. **`data-structures.scm`** — add the new `expval` variant and its extractor (a 2-member value, so it earns its own fields).
2. **`lang.scm`** — add the grammar production(s); `"pair"`/`"fst"` are just literals, so no lexer change.
3. **`interp.scm`** — add the matching `cases` branch(es), following unwrap → compute → re-wrap.

```scheme
;; data-structures.scm
(define-datatype expval expval?
    ...
    (pair-val (l expval?) (r expval?))
)

(define expval->pair (lambda (v)
  (cases expval v
    (pair-val (l r) (list l r))
    (else (expval-extractor-error 'pair v))
  )
))

;; lang.scm
(define the-grammar
  ....
  (expression ("pair" "(" expression "," expression ")") pair-exp)
  (expression ("fst"  "(" expression ")")                fst-exp)
)

;; interp.scm
(define value-of
  ...
  (pair-exp (e1 e2) (pair-val (value-of e1 env) (value-of e2 env)))
  (fst-exp  (e)     (car (expval->pair (value-of e env))))
)
```

Then **test** — `(run "fst(pair(3, 4))")` ⇒ `(num-val 3)`. A feature that reuses `num-val`/`bool-val` (e.g.
`add(e1, e2)` returning a sum) just skips step 1. Worked diffs for every construct: [[features|features.md]].

##### Book/guide page references:

| Language                  | Book pages | Guide pages   |
| ------------------------- | ---------- | ------------- |
| LET                       | 69         | 105           |
| PROC (data-structure rep) | 79         | 114           |
| EXPLICIT-REFS             | 111        | 148           |
| IMPLICIT-REFS             | 118        | 152 (partial) |

#### 2. Writing the grammar (`lang.scm`)

Read the production carefully — separate **terminals** (literal strings / keywords) from **non-terminals**
(`expression`, or a category you define), and spot which pieces carry data. **Count the data-bearing parts** —
that is exactly the field count your `cases` branch will take (literals are dropped). A new **keyword** is just a
literal string (no lexer change); only a genuinely new **token kind** (e.g. string literals) needs a lexical rule.

**Repetition → list fields.** `(arbno X)` ("zero or more") and `(separated-list X ",")` turn that piece into a
**single field that is a Scheme list**:

```scheme
(expression ("begin" expression (arbno ";" expression) "end") begin-exp)
;; node (begin-exp exp1 exps): exp1 : Exp, exps : list of Exp
```

- **Multiple symbols → parallel, index-aligned lists**: `(arbno identifier "=" expression)` yields `vars` and
  `exps` (a multi-binding `let`). `separated-list` behaves the same.
- Such a field is **always a list** — even for zero or one element — so handle `'()` (`null?`); never assume a single value.
- A `separated-list`'s **last argument is the separator and must be a terminal** (a string).

**Need ≥ 1 (`{X}+`)?** SLLGen has no one-or-more operator. Prefer **mandatory-first + `arbno`-rest** —
`X (arbno X)` (or `X (arbno "," X)`): the parser rejects zero outright, and the count is `(+ (length rest) 1)`.
This is often not optional: SLLGen builds an LL(1) parser, so a production that _starts_ with a nullable `arbno`
has no token to commit on and can collide with another rule (`grammar not LL(1): shift conflict`); a leading
literal fixes it. When you must use `(separated-list X ",")` (which matches empty), enforce ≥1 in the branch with
a `null?` guard. (To _count_ a repeated bare literal like `"&"`, make it a non-terminal — `(amp ("&") an-amp)` —
since literals capture nothing.)

**Your own non-terminals.** A feature can add a whole category, not just `expression` productions:

```scheme
(type-name ("number") type-name-number)                     ; field-less keyword variants (switch)
(option () option-empty)  (option ("const") option-const)   ; an empty alternative ⇒ optional syntax (const)
```

SLLGen generates a `type-name` / `option` datatype you `cases` on. An empty alternative makes a keyword
**optional**; a set of keyword variants makes a small tag category (used by `switch`, `const`, `guard`). To match
a _syntactic_ type tag against a _runtime_ value, map **both** through their own `cases` into one shared symbol
alphabet, then `eqv?` (see the `switch`/reflection patterns below).

**Lexer tweaks** are rare — e.g. admit a leading `_` in the `identifier` rule for a wildcard:

```scheme
(identifier ((or letter "_") (arbno (or letter digit "_" "-" "?"))) symbol)   ; tuples: let [x, _] = <10,20>
```

#### 3. Writing the interpreter (`interp.scm`) + the SDK

Add the `cases` branch and follow **unwrap → compute → re-wrap**. `(value-of exp env)` always returns a
**wrapped `ExpVal`** — `expval->…` it before Scheme can operate on it. The extractor doubles as a runtime type
check: `expval->num` errors on a `bool-val`, which is how `-(1, zero?(0))` is rejected. (Full discussion:
[why ever unwrap an ExpVal](#then-why-ever-unwrap-an-expval).)

```scheme
;; ❌ (- (value-of e1 env) (value-of e2 env))          ; can't subtract ExpVal records
;; ✅ (num-val (- (expval->num (value-of e1 env))      ; unwrap, compute, re-wrap
                  (expval->num (value-of e2 env))))
```

##### The branch SDK — everything callable inside a branch

**1 · Your inputs** — what's in scope: the **field variables** `f1 f2 …` from the `cases` pattern (sub-`Exp`s,
symbols, or numbers per the grammar — see [what you can use from the grammar](#what-you-can-use-from-the-grammar-in-a-branch));
**`env : Env`**; and the store (ch. 4+), a global reached through the store API below.

**2 · Recursion** — turn a sub-`Exp` into a value:

| call                 | type                 | use                                        |
| -------------------- | -------------------- | ------------------------------------------ |
| `(value-of exp env)` | `Exp × Env → ExpVal` | evaluate a sub-expression — your main move |

**3 · Constructors** (build the result; `data-structures.scm`):

| constructor    | wraps              | available in   |
| -------------- | ------------------ | -------------- |
| `(num-val n)`  | a Scheme number    | all            |
| `(bool-val b)` | a Scheme boolean   | all            |
| `(proc-val p)` | a `proc` (closure) | PROC+          |
| `(ref-val r)`  | a store reference  | EXPLICIT-REFS+ |

**4 · Extractors** (unwrap an operand; error on type mismatch) — the inverse:

| extractor          | `ExpVal →`     |
| ------------------ | -------------- |
| `(expval->num v)`  | Scheme number  |
| `(expval->bool v)` | Scheme boolean |
| `(expval->proc v)` | a `proc`       |
| `(expval->ref v)`  | a `Ref`        |

**5 · Environment** (`environments.scm`):

| call                                   | type                                              | use                                                       |
| -------------------------------------- | ------------------------------------------------- | --------------------------------------------------------- |
| `(apply-env env var)`                  | `Env × Sym → ExpVal` (or `Ref` in IMPLICIT-REFS+) | look a variable up                                        |
| `(extend-env var val env)`             | `Sym × ExpVal × Env → Env`                        | bind one name                                             |
| `(extend-env-rec name b-var body env)` | `… → Env`                                         | (LETREC) recursive binding                                |
| `(extend-env-rec* … )`                 | `… → Env`                                         | (IMPLICIT-REFS) recursive binding via the store           |
| `(empty-env)` / `(init-env)`           | `→ Env`                                           | base / preloaded env (usually only in `value-of-program`) |

**6 · Procedures** (PROC+):

| call                       | type                     | use                                 |
| -------------------------- | ------------------------ | ----------------------------------- |
| `(procedure var body env)` | `Sym × Exp × Env → proc` | **build** a closure (capture `env`) |
| `(apply-procedure p arg)`  | `proc × ExpVal → ExpVal` | **call** a closure                  |

**7 · Store** (chapter 4+; `store.scm`) — cells hold **`ExpVal`s**, so wrap on write / unwrap on read:

| call                  | type               | use                                                          |
| --------------------- | ------------------ | ------------------------------------------------------------ |
| `(newref val)`        | `ExpVal → Ref`     | allocate a cell — `(newref (num-val 5))`                     |
| `(deref ref)`         | `Ref → ExpVal`     | read a cell — `(expval->num (deref r))`                      |
| `(setref! ref val)`   | `Ref × ExpVal → ⊥` | overwrite a cell (returns a dummy)                           |
| `(initialize-store!)` | `→`                | reset memory — called by `value-of-program`, not in branches |

Specialised: `make-pair`/`left`/`right`/`setleft`/`setright` (MUTABLE-PAIRS); `a-thunk` + `value-of-thunk` (CALL-BY-NEED).

**8 · Errors & dispatch:** `(eopl:error 'who "msg ~s" arg)` raises a runtime error (extractors call this on
mismatch). `(cases <type> v …)` destructures any datatype — not just the AST: `cases proc` inside
`apply-procedure`, `cases expval` inside an extractor.

**9 · Scheme you'll lean on** (the interpreter is written in Scheme; full reference in the [Scheme chapter](#scheme)):
`let`/`let*` to name unwrapped operands; `if`/`cond`; arithmetic/comparison (`+ - * /`, `= < >`, `zero?`) wrapped
back into `num-val`/`bool-val`; `cons`/`car`/`cdr`/`null?`/`map`/`length`/`list-ref` for list-valued fields;
`eqv?`/`equal?` to compare symbols; `lambda`; and `letrec` for a local recursive helper over a list field:

```scheme
(begin-exp (exp1 exps)                       ; consume an (arbno …) list: return the last value
  (letrec ((vob (lambda (e es)
                  (let ((v (value-of e env)))
                    (if (null? es) v (vob (car es) (cdr es)))))))
    (vob exp1 exps)))
```

To **aggregate** a list field to one value, `foldl`/`foldr` (unwrap each, re-wrap once):
`(num-val (foldl (lambda (e acc) (+ (expval->num (value-of e env)) acc)) 0 exps))`. ⚠️ Argument order differs by
dialect: Racket `foldl`/`foldr` pass `(element acc)`, R6RS/EOPL `fold-left` passes `(acc element)`. For a plain
sum of raw numbers, `(apply + lst)`.

##### Types & where they're defined

Who defines each type the interpreters use — **Scheme** primitive, the **EOPL library**, **SLLGen** (from the
grammar), or one of **your** files.

| type / datatype                                                                     | defined by                      | where (file · line)                                                                                                                        |
| ----------------------------------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `number`, `boolean`, `string`, `symbol`, pair/list + their `?` predicates           | **Scheme** (runtime primitives) | — built into Racket                                                                                                                        |
| `define-datatype`, `cases`, `eopl:error`, `eopl:printf`                             | **EOPL library**                | `(lib "eopl.ss" "eopl")`                                                                                                                   |
| `program`, `expression` (+ every `*-exp` variant), the `type`/`type-name` datatypes | **SLLGen**, from the grammar    | generated by `sllgen:make-define-datatypes` ← [`lang.scm` `the-grammar`](https://github.com/Barakkol33/openu/blob/main/programming-languages/chapter3/let/lang.scm)                                        |
| `expval` (`num-val`, `bool-val`, `proc-val`, `ref-val`, …) + extractors             | your file                       | [`data-structures.scm:11`](https://github.com/Barakkol33/openu/blob/main/programming-languages/chapter3/let/data-structures.scm) (variants added per language)                                             |
| `proc` (closure: `procedure`)                                                       | your file                       | [`data-structures.scm:53`](https://github.com/Barakkol33/openu/blob/main/programming-languages/chapter3/proc-ds/data-structures.scm) (PROC+)                                                               |
| `environment` (`empty-env` / `extend-env` / `extend-env-rec`)                       | your file                       | [`data-structures.scm:44`](https://github.com/Barakkol33/openu/blob/main/programming-languages/chapter3/let/data-structures.scm); a `define-datatype` from LETREC on                                       |
| `reference` (= an integer index) + `the-store`                                      | your file                       | [`store.scm:39`](https://github.com/Barakkol33/openu/blob/main/programming-languages/chapter4/explicit-refs/store.scm) (ch. 4+)                                                                            |
| `mutpair` · `thunk` (`a-thunk`)                                                     | your file                       | [`pairval1.scm:13`](https://github.com/Barakkol33/openu/blob/main/programming-languages/chapter4/mutable-pairs/pairval1.scm) · [`data-structures.scm:121`](https://github.com/Barakkol33/openu/blob/main/programming-languages/chapter4/call-by-need/data-structures.scm) |

Rules of thumb: a **`*-exp`** node or the `type` datatype → **SLLGen** made it (never `define-datatype` those); a
**value** the interpreter computes (`expval`, `proc`, `thunk`, `mutpair`) → **you** wrote it in `data-structures.scm`;
plumbing (`environment`, `reference`, `substitution`, …) → **you**, in the matching support file; any `?` predicate
you didn't define (`number?`, `symbol?`, `null?`) → **Scheme**.

##### Recurring patterns

- **Marker value (wrap-on-bind, strip-on-read).** Tag a stored value with a wrapper variant; unwrap it at
  `var-exp` so the rest of the interpreter never sees the tag (but `set` still can):
  `(var-exp (var) (strip-const (deref (apply-env env var))))`.
  [[features|const]], [[features|guard]].
- **Optional syntax** via a nullable non-terminal (`option-empty`), then `cases` on which variant you got.
  [[features|const]], [[features|guard]].
- **Runtime type reflection.** One helper maps any `ExpVal` to a type symbol; expose it as ops or dispatch on it:
  `(define expval-type-of (lambda (v) (cases expval v (num-val (n) 'num) (bool-val (b) 'bool) (proc-val (p) 'proc))))`.
  [[features|type]], [[features|switch]].
- **Overloading.** `proc-val` carries a _list_ of procs; `apply-procedure` runs the first whose param type matches
  the argument's runtime type. [[features|overload-proc]].
- **Persistent state.** Give a value a `reference?` field and `setref!` it to keep a cursor/counter across uses.
  [[features|generator]].
- **Dynamic binding.** Thread the call-site `env` into `apply-procedure` and use it instead of the closure's
  `saved-env`. [[features|dynamic-binding]].
- **Lazy / deferred evaluation (4 moves).** A constructor **defers** (returns an `unevaluated-val` holding the
  unrun pieces **and the env**); an `evaluate` helper turns a deferred value into a real one (else passes through);
  an `evaluate-ref` helper forces the value behind a store ref and `setref!`s it back (memoize once); the
  **consumer** (not `var-exp`) forces — special-casing a `var-exp` operand so it can grab the ref with `apply-env`
  and write the forced value back. [[features|letlazy]], [[features|map]].
- **Inspect an operand's AST shape** with `cases expression` instead of evaluating it — when behavior depends on
  _what kind_ of expression an operand is (e.g. "is it a bare variable?"):
  `(cases expression e1 (var-exp (v) <use (apply-env env v)>) (else <(value-of e1 env)>))`.
- **Loop / accumulate over a list.** Walk a list field, optionally filtering (by type) or skipping/breaking on a
  guard, building a sum or a new `list-val`. [[features|fold]],
  [[features|forsum]], [[features|foreach]],
  [[features|do]], [[features|forproc]].
- **Statement (no useful value).** A construct whose result is irrelevant returns a fixed dummy
  (`(num-val 27)`, `901`/`902`); observe its effect through mutation.
  [[features|event]], [[features|forproc]].
- **Aggregate value + access.** Build a `list-val`/`tuple-val` from a `(separated-list …)`, then consume it by
  index or positional destructuring (`_` skips). [[features|map]],
  [[features|tuples]], [[features|arr]].
- **Variable-arity proc/call.** Params and args are lists; bind/dispatch by **count** (`extend-env*`, with a
  length check). [[features|overload-count]].

## Right before the test

### Insightful exercises to view

Each teaches an unique technique — worth a final read:

- **[[features|tuples]]** — destructuring `let [a, _, c] = <e1,e2,e3>`: adds a
  `tuple-val`, a _second_ `let`-target form, and `_`-skip via a lexer tweak — one keyword (`let`) parsing two
  different shapes.
- **[[features|generator]]** — a value that carries a store `reference?`
  (its cursor) _inside_ the `expval`, so `::g` advances persistent state across calls and `??g` tests exhaustion.
- **[[features|const]]** — wrap-on-bind / strip-on-read marker value: reads see
  through the `const-val` tag but `set` on it errors; `(f const v)` re-wraps the argument as const before handing
  it to `apply-procedure`.
- **[[features|enum]]** — multiple enum definitions plus a `match` that must be
  **exhaustive**: you actually check every enum symbol is covered (a real semantic check, not just dispatch).
- **[[features|exception]]** — `try`/`catch`/`finally`/`throw` with **no host-language
  `raise`**: exceptions are `excp-val` values that every branch must check-and-propagate, so it touches almost the
  whole interpreter.
- **[[features|overload-proc]]** — dispatch by argument type needs a richer
  `proc-val` (one slot per type) plus an `empty-proc` sentinel to initialize the unfilled slots; calling an empty
  slot errors.
- **[[features|multiptr]]** — multi-level pointers (`&&&x` / `***p`): the
  value-and-deref design is non-trivial, and the **number of `&`/`*` is counted off the grammar** (a `{X}+`
  repetition counted via the leading-literal trick).

### Reminders & Gotchas

- List sections you'll change — the trio in the [feature overview](#1-feature-overview).
- **Read your code line-by-line** to verify it's correct — assume you forgot something.
- **Name the type of every variable** as you read — most bugs here are type confusions the loose syntax hides:
  is each binding an `Exp`, an `ExpVal`, a raw Scheme value, a datatype variant, a `Ref`, a list, or an env? Then
  check every use matches (`value-of` wants an `Exp`; `expval->…`/`apply-procedure` want an `ExpVal`/`proc`;
  `deref`/`setref!` want a `Ref`).
- Check your solution against **all** the examples; a draft on paper first helps.
- **`symbol` vs `string`.** Names from the lexer's `identifier` rule, and any `'tag` you build, are **symbols**, not
  strings. Predicate with `symbol?`, you can compare with `equal?` as long as you care only about the values and not it being the exact same about object.
- **Identifier vs expression** - A field that _names a variable_ is looked up with `apply-env` (then
  `expval->…`); a _sub-expression_ field is computed with `value-of` first.
- **Build with the variant constructor, not the type name** — `(enmtyp ids)`, never `(enumtype ids)`; the type name
  is only the predicate / `cases` head.
- **Parallel lists:** validate equal length before zipping (`for/proc`'s `[ids]`/`[exprs]`, `letrec`'s names/bodies)
  — a `car`/`cdr` walk off the shorter list errors confusingly mid-iteration.
- **Validate given list length if required** - Using the grammar itself or inside the interpreter.
- **`define-datatype` field guards run at construction.** A sentinel like `'none` can't go into a `proc?` field.
  Either widen the predicate — `(lambda (x) (or (proc? x) (eqv? x 'none)))` — or add a variant
  (`(define-datatype maybe-proc … (no-proc) (a-proc (p proc?)))`) so `cases` makes absence explicit.
- A `separated-list`'s **last argument is the separator and must be a terminal** (a string).
- Use `let`/`let*`/`letrec` (or external helpers) to keep long branches short and readable.
- Don't add stray parens — `( )` means a procedure call and will both confuse and break the solution.

### Useful information

It will be useful for you to include this in the guide:

```
# Pages
| Language      | Book | Guide      |
| ------------- | ---- | ---------- |
| let           | 69   | 105        |
| proc          | 79   | 114        |
| explicit-refs | 111  | 148        |
| implicit-refs | 118  | 152 (some) |

# let, proc
(define-datatype t t? (name (p1 t1?) (p2 t2?)))
(cases type v (c1 (p1 p2) exp1) (else exp2))
(apply-env env var) -> expval
(value-of expval1 env) -> expval
(map func lst) -> list
(cons item lst) -> [item] + lst
(list-ref lst index) -> lst[index]
(member value lst) -> slice of lst from index to the end or #f
(foldr f init '(a b c)) -> `(f a (f b (f c init)))` [f is (lambda (elem acc))]
(extend-env var val env)
(procedure var body env)
(apply-procedure proc1 arg)
(equal? v1 v2)
(arbno X), (separated-list exp ",")
(cond (bool1 exp1) (else exp2))
(eopl:printf "message")
(eopl:error 'location "message")
- `symbol` type exmaples - 'num, 'a,
- Count length of char in grammar - must use non terminal
- Complex type -
  (define proc-or-none?(lambda (x)
    (or (proc? x) (eqv? x 'none))))
- Read code very carefully line-by-line to verify it is correct, assume I forgot something

(define extend-env* (lambda (vars vals env2)
  (if (null? vars)  # assumes (length vars) = (length vals)
    env2
    (extend-env (car vars) (car vals) (extend-env* (cdr vars) (cdr vals) env2))
  )
))

# Refs
(newref expval1) -> reference
(deref ref) -> expval
(setref! ref expval1)
# implicit-refs
(apply-env env var) -> ref
(deref (apply-env env var)) -> expval
- Lazy calculation
  - Store in expval using "expression?" type
  - Rewrite in var:
    Check if var using "(cases expression (var-exp (v) ...))"
    If var then get ref using "(apply-env env var)"
    Rewrite value using `setref!`

## tuples example
# lang
(expression ("let" let-target "=" expression "in" expression) let-exp)
(let-target (identifier) single-target)
(let-target ("[" (separated-list slot ",") "]") multi-target)
(slot (identifier) named-slot)
(slot ("_") wild-slot)
# interp
(let-exp (target exp body)
  (cases let-target target
    (single-target (id)  (...))
    (multi-target(slots) (...))
  )
)

# Infer
- Apply current subs on equation
- Write current subs and apply equation on them
- Write new equation in subs
- Flip sides of equations if needed, drop "t = t"
- Compare function types if needed to extract other types
- Possible results:
  - Type
  - Type with var
  - Contradiction like int = bool
  - Contradiction like t1 = t1 -> t2
```

##### `main.py` — the practice harness

Copies a pristine language into a scratch **env** under `envs/`, lets you hand-edit it into a **feature**, and
captures/replays that feature as a portable diff — so every change becomes a reusable, testable artifact.

```sh
python3 main.py init proc-ds tuples           # envs/proc-ds-tuples <- pristine proc-ds
python3 main.py test proc-ds-tuples           # run that env's Racket test suite
python3 main.py export proc-ds-tuples tuples  # capture edits -> features/proc-ds-tuples.diff
python3 main.py import tuples proc-ds-try      # replay a feature onto another env
python3 main.py test-all                       # apply every feature, run tests, report PASS/FAIL
python3 main.py export-all                      # regenerate features.md from all diffs
```

### Nice to know

The remaining cheatsheets — reach for them when a specific feature calls for it.

#### Language evolution (chapters 3–4)

| feature           | LET   | PROC                   | LETREC                  | EXPLICIT-REFS        | IMPLICIT-REFS                 |
| ----------------- | ----- | ---------------------- | ----------------------- | -------------------- | ----------------------------- |
| procedures        | ❌    | ✅ (anonymous, `proc`) | ✅ recursive (`letrec`) | ✅ recursive         | ✅ via `extend-env-rec*`      |
| recursion         | ❌    | ❌                     | ✅                      | ✅                   | ✅ (functions only, not data) |
| env binds         | value | value                  | value                   | value or reference   | **reference only**            |
| uses the store    | ❌    | ❌                     | ❌                      | ✅ manual (`newref`) | ✅ automatic (every var)      |
| mutable variables | ❌    | ❌                     | ❌                      | ✅ via `setref`      | ✅ via `set`                  |
| closures          | ❌    | ✅                     | ✅ (+ recursion)        | ✅                   | ✅                            |

(MUTABLE-PAIRS / CALL-BY-REFERENCE / CALL-BY-NEED build on IMPLICIT-REFS — same store model, adding mutable pairs
and the parameter-passing disciplines below.)

#### Denoted vs. expressed values

**ExpVal** = what `value-of` returns. **DenVal** = what the environment binds a name to. They coincide until the
store appears, where DenVal becomes a _reference_.

| language                   | DenVal (env binds)                                                                       | ExpVal (value-of returns)             |
| -------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------- |
| **LET**                    | Int + Bool                                                                               | Int + Bool                            |
| **PROC**                   | Int + Bool + Proc                                                                        | Int + Bool + Proc                     |
| **LETREC**                 | Int + Bool + Proc                                                                        | Int + Bool + Proc                     |
| **LEXADDR**                | Int + Bool + Proc _(by position, not name)_                                              | Int + Bool + Proc                     |
| **EXPLICIT-REFS**          | Int + Bool + Proc + **Ref**                                                              | Int + Bool + Proc + **Ref**           |
| **IMPLICIT-REFS**          | **Ref** _(a location)_                                                                   | Int + Bool + Proc + Ref               |
| **MUTABLE-PAIRS**          | **Ref**                                                                                  | Int + Bool + Proc + Ref + **MutPair** |
| **CALL-BY-REFERENCE**      | **Ref**                                                                                  | Int + Bool + Proc + Ref + MutPair     |
| **CALL-BY-NEED**           | **Ref** → (Thunk or value) in the store                                                  | Int + Bool + Proc + Ref + MutPair     |
| **CHECKED** / **INFERRED** | same runtime as LETREC (Int + Bool + Proc); statically a **Tenv** maps names → **Types** | Int + Bool + Proc                     |

- **Chapter 3** — DenVal = ExpVal: the env stores values directly.
- **EXPLICIT-REFS** — references are ordinary expressed values you make by hand, so DenVal is still = ExpVal (now
  _including_ Ref).
- **IMPLICIT-REFS onward** — the pivot: DenVal becomes **Ref only**; reading a variable dereferences. This is what
  enables assignment and aliasing.
- **CALL-BY-NEED** — the location may hold a **Thunk** until first forced; a Thunk is _not_ an ExpVal (never escapes
  the store).
- **Types** — at run time they behave like LETREC; the checker adds a _static_ **Tenv** (names → Types).

#### Parameter-passing modes

All routed through one helper, `value-of-operand`, which decides what to hand the procedure:

| mode                             | what's passed                      | effect                                       |
| -------------------------------- | ---------------------------------- | -------------------------------------------- |
| **call-by-value** (EOPL default) | the value, in a **fresh** location | inside changes don't leak out                |
| **call-by-reference**            | the caller's **existing** location | aliasing — inside changes _do_ leak out      |
| **call-by-name**                 | an unevaluated **thunk**           | recomputed on _every_ use (lazy, no caching) |
| **call-by-need**                 | a thunk, **memoized**              | lazy, but computed at most once              |

#### `print` / `display` — a side-effecting builtin (returns a dummy)

Adding a `print(e)` that evaluates `e`, displays it, and yields a throwaway value — the same _effect-then-dummy_
shape as `setref`/`set` (see [why `begin` + `num-val`](#explicit-refs)):

```scheme
;; grammar (lang.scm) — one new production:
(expression ("print" "(" expression ")") print-exp)

;; interp (interp.scm) — unwrap nothing extra; just display the value and return a dummy:
(print-exp (e)
  (let ((v (value-of e env)))           ; evaluate the argument to an ExpVal
    (begin
      (eopl:printf "~s~%" v)            ; SIDE EFFECT — print it (`~s` = value, `~%` = newline)
      (num-val 1))))                    ; dummy ExpVal so value-of still returns one
```

Usage: `print(-(8,3))` prints `#(struct:num-val 5)` and evaluates to `(num-val 1)`.

Notes:

- `eopl:printf` is the EOPL print procedure (Scheme-level); for a raw Scheme value use `display`/`(eopl:printf
"~s~%" x)`. To print the _unwrapped_ number instead of the `num-val` record, unwrap first:
  `(eopl:printf "~s~%" (expval->num v))`.
- Like every store/effect op, it must still **return an `ExpVal`** — hence the dummy `(num-val 1)`. Sequence several
  with the target language's `begin … end`.
- This is purely a side effect; it doesn't change the value of `e` (it returns the dummy, not `v`). If you'd rather
  print _and pass the value through_, return `v` instead of `(num-val 1)`.

## Part 2 — Type inference (question 3)

Question 3 is the Hindley-Milner type-inference algorithm for the **INFERRED** language. The language
itself — grammar, substitutions, the unifier, how `type-of` threads a substitution — is described
under [INFERRED](#inferred) in the course material; what follows is _how to run the algorithm by
hand_.

### Step 1 — give each variable and non-trivial sub-expression a type variable

The whole expression is `t0`; each bound variable gets its own (`tf`, `tx`, …) and each compound
sub-expression gets `t1, t2, …`. Literals (`3`, `0`) get **no** variable — their type is just `int`.

### Step 2 — generate the constraints

The inferrer walks the AST **bottom-up** (`tₑ` = the type of `e`). The nodes that call `unifier`
**emit an equation**; the rest just build or propagate a type:

| expression                      | constraints emitted (`unifier` calls) | meaning                                                                                   |
| ------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------- |
| `42` (const)                    | `t_res = int`                         | a literal is `int` outright                                                               |
| `x` (var)                       | `t_res = tenv(x)`                     | looked up in the type environment                                                         |
| `zero?(E)`                      | `t_E = int`; `t_res = bool`           | tests an int, yields a bool                                                               |
| `-(E1, E2)`                     | `t₁ = int`, `t₂ = int`; `t_res = int` | arithmetic needs numeric inputs                                                           |
| `if E1 then E2 else E3`         | `t₁ = bool`, `t₂ = t₃`; `t_res = t₂`  | condition is bool; both branches agree                                                    |
| `let x = E1 in Body`            | `t_x = t₁`, `t_res = t_body`          | no equation — just extends the tenv                                                       |
| `proc (x : ?) Body`             | `t_res = tₓ → t_body`                 | builds a function type (`tₓ` = the annotation, or a fresh tvar if `?`)                    |
| `(Rator Rand)`                  | `t_rator = t_rand → t_res`            | **the critical rule:** the function's type must match arg→result; `t_res` is a fresh tvar |
| `letrec ? p(x : ?) = Body in E` | `t_Body = t_r`; `t_res = t_E`         | the body must match the declared result type (`t_r` = `p`'s result annotation)            |

### Step 3 — unify (the two-column worksheet)

Keep two columns: **Equations** (still to solve) and **Substitution** σ (solved so far — every
left-hand side is a variable). Start with every equation on the left and σ empty. Take each `L = R`
and apply the **first** matching rule:

1. **Apply σ to the equation first** — replace any variable already bound in σ by its binding.
2. **Identity** (`int = int`, `t2 = t2`) → **discard**.
3. **A variable on one side** → move `L = R` into σ (if only `R` is the variable, **switch sides**
   first: `int = tx` ⟶ `tx = int`). On moving, **propagate** the binding through all of σ. **Occurs
   check:** refuse `t = R` when `t` appears _inside_ `R` (e.g. `tf = tf -> int`) → no solution.
4. **Neither side a variable** → both function types → **decompose** `a -> b = c -> d` into `a = c`,
   `b = d`. Any other mismatch (`int = bool`, `int = a -> b`) → clash → no solution.

When the Equations column is empty, σ is the solution; the type is `t0` with σ fully applied.

**Worked example** — `proc (f) proc (x) -((f 3),(f x))`. Variables: `t0`=whole, `t1`=`proc(x)…`, `t2`=`-(…)`,
`t3`=`(f 3)`, `t4`=`(f x)`. Equations:

```text
(1) t0 = tf -> t1      (2) t1 = tx -> t2      (3) t3 = int
(4) t4 = int           (5) t2 = int           (6) tf = int -> t3      (7) tf = tx -> t4
```

Worksheet (only the meaningful action per equation is shown):

| take | equation         | action                                            | substitution after                                                    |
| ---- | ---------------- | ------------------------------------------------- | --------------------------------------------------------------------- |
| (1)  | `t0 = tf -> t1`  | LHS var → move                                    | `t0 = tf -> t1`                                                       |
| (2)  | `t1 = tx -> t2`  | move; propagate `t1`                              | `t0 = tf -> (tx -> t2)`, `t1 = tx -> t2`                              |
| (3)  | `t3 = int`       | move                                              | …, `t3 = int`                                                         |
| (4)  | `t4 = int`       | move                                              | …, `t4 = int`                                                         |
| (5)  | `t2 = int`       | move; propagate `t2`                              | `t0 = tf -> (tx -> int)`, `t1 = tx -> int`, `t2 = int`                |
| (6)  | `tf = int -> t3` | apply σ → `tf = int -> int`; move; propagate `tf` | `t0 = (int -> int) -> (tx -> int)`, …, `tf = int -> int`              |
| (7)  | `tf = tx -> t4`  | apply σ → `int -> int = tx -> int`; **decompose** | → new eqns `int = tx`, `int = int`                                    |
|      | `int = tx`       | switch → `tx = int`; move; propagate `tx`         | `t0 = (int -> int) -> (int -> int)`, `t1 = int -> int`, …, `tx = int` |
|      | `int = int`      | identity → discard                                | (done)                                                                |

Result: **`t0 = ((int -> int) -> (int -> int))`**.

### Step 4 — failures & insights

- **Type clash** — `if x then -(x,1) else 0` forces `tx = bool` (the condition) _and_ `tx = int` (from
  `-(x,1)`); applying σ gives `bool = int` → **untypable**.
- **Occurs check** — `proc (f) zero?((f f))` gives `tx = tx -> t8`; `tx` occurs inside its own
  right-hand side → infinite type → **untypable**. This is exactly what the occurs check in rule 3 prevents.
- **Monomorphic lock-in** — base INFERRED has no real polymorphism: `proc (x : ?) x` infers `tx -> tx`,
  but once you apply it to an `int`, `tx` is **locked to `int`** for the rest of the program.

**Common mistakes:** forgetting to apply σ _before_ classifying an equation; dropping an equation whose
variable is on the right (switch sides instead); propagating a binding only into `t0` rather than all of
σ; treating `int = int` / `t = t` as an error; skipping **decomposition** of `a -> b = c -> d`.

### CLI reference — `infer`

`python3 main.py infer '<program>'` type-infers an INFERRED program and prints the whole derivation —
fresh type variables, the generated constraints, then unification step by step (the same by-hand
method above) — so you can check your hand-worked answer against the tool. A bracketed
`[sub in equation: …]` marks a step where applying the substitution left the equation unchanged. Add
`--brief` for just the final type, or run it with no program to print the surface-syntax reference.

```
$ python3 main.py infer 'proc (x : ?) -(x,1)'
========================================================================
PROGRAM:  proc (x : ?) -(x, 1)
========================================================================

Initial type environment (free vars):  x:int  v:int  i:int
Constants have no type variable (a literal is `int`).

--- Step 0: a type variable for every variable and compound sub-expression ---
  tx   = type of   x   (variable)
  t0   = type of   proc (x : ?) -(x, 1)
  t1   = type of   -(x, 1)

--- Step 1: constraints generated from the AST ---
  C1   tx = int                [- needs int operands]
  C2   t1 = int                [- yields an int]
  C3   t0 = (tx -> t1)         [proc builds arg -> result]

--- Step 2: unification (apply subs, then solve each equation) ---
  1) choose equation:   tx = int   [- needs int operands]
     [sub in equation:   tx = int]
     new/changed subs:  { tx -> int }
  2) choose equation:   t1 = int   [- yields an int]
     [sub in equation:   t1 = int]
     new/changed subs:  { t1 -> int,  tx -> int }
  3) choose equation:   t0 = (tx -> t1)   [proc builds arg -> result]
     sub in equation:   t0 = (int -> int)
     new/changed subs:  { t0 -> (int -> int),  t1 -> int,  tx -> int }

--- Final subs ---
  { t0 -> (int -> int),  t1 -> int,  tx -> int }

========================================================================
TYPE OF PROGRAM:  t0   (= (int -> int))
========================================================================
```
