---
source: blearning/openu-cs/programming-languages/03-appendix-variants-optimizations/_index.md
---
Branches off the main LET → PROC → LETREC and store progressions: a worked scoping exercise, a
compile-time optimization (LEXADDR), the alternative parameter-passing disciplines
(call-by-reference, call-by-need), and an error-handling extension (exceptions). Each is presented
as a delta on the chapter it extends.

## Nested shadowing — which binding wins? (PROC)

**Q.** Evaluate `((proc (x) proc (x) (x 12) 7) proc (x) -(x,8))`.

It's tempting to think the **first** `proc (x)` (the one applied first, binding `x = 7`) sets the value that the
body sees. It doesn't — under lexical scoping the **innermost** binding shadows the outer one.

**Parse.** The rator is itself a call `(F 7)`:

```
call( rator = call( proc(x, proc(x, (x 12))),  7 ),   rand = proc(x, -(x,8)) )
```

**Eval** (each `proc` captures the current env; each application _prepends_ a new frame; `lookup` returns the
**first** match, front→back):

```
(F 7)                : apply proc(x, proc(x,(x 12))) to 7
                       ρ1 = [x=7] ρ0,  body proc(x,(x 12)) → closure C2 (saved env ρ1)
rand                 : proc(x,-(x,8)) → closure C3
apply C2 to C3       : ρ2 = [x=C3] ρ1 = [x=C3] [x=7] ρ0
                                          ▲inner    ▲outer (set first, now buried)
  (x 12)             : lookup x in ρ2 → C3   (the x=7 is shadowed, never reached)
                       (C3 12) → -(12,8) = 4
```

**A. `4`** — not `3`, and not an error.

**Takeaway.** _Set first ≠ wins._ `extend-env` only ever adds a frame **in front**, and `apply-env` returns the
**first** match, so the binding created **last** (the lexically closest `proc (x)`) is the one the body sees. The
probe that proves it: the body uses `x` as a _function_ (`(x 12)`), so if the outer `x = 7` had won you'd get an
error (`(7 12)`); getting `4` shows the inner `x` (the proc) won. (See [the `let` family](#the-let-family--binding-scope)
and [PROC](#proc).)

## LEXADDR

Same language as PROC, but variable **names are compiled away** into _lexical addresses_ before execution: a
`(depth)` index saying how many scopes out the binding lives. Adds a whole **translator pass** between parse and
eval. Source: [lexaddr](https://github.com/Barakkol33/openu/tree/main/programming-languages/chapter3/lexaddr/).

**Example** — source is identical to PROC; the translator rewrites each variable to its address first:

```text
% source
let x = 37 in proc (y) -(y, x)
% after translation — inside the proc body, y is 0 scopes out, x is 1:
%let 37 in %lexproc -(%nameless-var 0, %nameless-var 1)
```

**Pipeline now has three stages** ([top.scm](https://github.com/Barakkol33/openu/blob/main/programming-languages/chapter3/lexaddr/top.scm)):

```
scan&parse  →  translation-of-program  →  value-of-translation
 (names)        (names → addresses)         (runs nameless code)
```

**Grammar** — new "nameless" productions the translator emits (the `%` keywords mark compiled forms):

```scheme
(expression ("%nameless-var" number) nameless-var-exp)   ; a variable, as a depth index
(expression ("%let" expression "in" expression) nameless-let-exp)
(expression ("%lexproc" expression) nameless-proc-exp)
```

**Translator** ([translator.scm](https://github.com/Barakkol33/openu/blob/main/programming-languages/chapter3/lexaddr/translator.scm)) walks the AST with a **static
environment** (`senv` = just a list of the names in scope) and replaces each variable with its address:

```scheme
(var-exp (var)   (nameless-var-exp (apply-senv senv var)))   ; name → index
(let-exp (var exp1 body)
  (nameless-let-exp (translation-of exp1 senv)
                    (translation-of body (extend-senv var senv))))  ; push name onto senv
(proc-exp (var body)
  (nameless-proc-exp (translation-of body (extend-senv var senv))))
```

**`value-of`** now runs against a **nameless environment** (just a list of values — no names). Lookup is plain
indexing, no symbol comparison:

```scheme
(nameless-var-exp (n) (apply-nameless-env nameless-env n))   ; index into the list
(nameless-let-exp (exp1 body)
  (value-of body (extend-nameless-env (value-of exp1 nameless-env) nameless-env)))
(nameless-proc-exp (body)
  (proc-val (procedure body nameless-env)))
```

Key ideas:

- **Two environments, two phases.** `senv` (compile time) holds _names_ to compute addresses; `nameless-env`
  (run time) holds _values_ and is indexed by those addresses.
- **De Bruijn indices.** A lexical address is `(depth, position)`: **depth** = how many enclosing scopes (shells)
  out the binding lives; **position** = which slot within that frame. This simplified LET-based language binds one
  variable per scope, so a single **depth** number suffices.
- **Why** — at run time the env is a flat list, so lookup is immediate `list-ref` (O(1)) instead of walking and
  comparing symbol strings (O(n)); names exist only until translation.

## CALL-BY-REFERENCE

Same surface language as MUTABLE-PAIRS, but **changes how arguments are passed**: a variable argument shares the
caller's location instead of getting a fresh copy. Source: [call-by-reference](https://github.com/Barakkol33/openu/tree/main/programming-languages/chapter4/call-by-reference/).

**Example** — a real swap, because `a` and `b` are passed by reference:

```text
let swap = proc (x) proc (y)
             let t = x in begin set x = y; set y = t end
in let a = 33 in let b = 44 in
   begin ((swap a) b); -(a, b) end       % a,b swapped → 44 - 33   => 11
                                         % (call-by-value would give 33 - 44 = -11)
```

**Grammar / data structures** — unchanged from the previous language.

**`value-of`** — the difference is one helper, `value-of-operand`, used by `call-exp` instead of plain `value-of`:

```scheme
(define value-of-operand
  (lambda (exp env)
    (cases expression exp
      (var-exp (var) (apply-env env var))      ; pass the EXISTING location (alias!)
      (else (newref (value-of exp env))))))    ; non-variables still get a fresh location
;; apply-procedure then binds the parameter directly to that ref (no extra newref)
```

Compare IMPLICIT-REFS, where the argument was _always_ `(newref arg)` — a fresh box (call-by-value).

**Key ideas**

- **Call-by-value vs. call-by-reference** — the whole difference is "fresh location" vs. "share the caller's".
- **Aliasing** — callee and caller variables can name the same box, so `set` inside the proc is visible outside.
- A `swap(x, y)` procedure now actually swaps the caller's variables; non-variable args still get fresh refs.

## CALL-BY-NEED

Lazy evaluation: arguments are passed **unevaluated as thunks**, forced on first use, then **memoized**. Source:
[call-by-need](https://github.com/Barakkol33/openu/tree/main/programming-languages/chapter4/call-by-need/).

**Example** — the argument is a type error, but it's never used, so it's never forced:

```text
let f = proc (x) 11
in (f -(1, zero?(0)))                    % bad arg ignored → no error        => 11
                                         % (call-by-value would crash forcing -(1, bool))
```

**Grammar** — unchanged from CALL-BY-REFERENCE.

**Data structures** — a `thunk` captures a delayed expression with its env; thunks live in the store (behind refs):

```scheme
(define-datatype thunk thunk? (a-thunk (exp1 expression?) (env environment?)))
```

**`value-of`** — arguments become thunks; `var-exp` forces and caches:

```scheme
(define value-of-operand
  (lambda (exp env)
    (cases expression exp
      (var-exp (var) (apply-env env var))      ; share ref (as call-by-reference)
      (else (newref (a-thunk exp env))))))     ; delay everything else

(var-exp (var)
  (let* ((ref1 (apply-env env var)) (w (deref ref1)))
    (if (expval? w)
        w                                       ; already forced
        (let ((v1 (value-of-thunk w)))          ; force the thunk…
          (begin (setref! ref1 v1) v1)))))       ; …and memoize it back into the store
```

**Key ideas**

- **Lazy / call-by-need** — an argument is evaluated only if and when used, not at the call.
- **Memoization** — the first force writes the value back, so later uses are O(1) (this is what distinguishes
  call-by-_need_ from call-by-_name_, which would re-evaluate each time).

The **four parameter-passing modes** (call-by-value / reference / name / need) are compared in the
[Parameter-passing modes](#parameter-passing-modes) cheatsheet.

## Exceptions (LET)

Errors stop **aborting** the program; instead they become **exception values that propagate**, and
`try` / `catch` / `finally` / `throw` let you intercept them. Crucially there is **no** Scheme
`raise`/`with-handlers`/`dynamic-wind` — the LET interpreter is direct-style (pre-continuations), so
`value-of` simply **returns** an `excp-val` and every composite expression checks for one and bails
out. Source: feature `let-exception` (exam 2023b-84).

**Example** — a type error inside the `let` binding propagates as a value, so the body `78` is never reached:

```text
let t = -(6, zero?(9)) in 78    % zero?(9) is a bool → -(6,bool) → "not a number"
                                % => (excp-val (Exception "not a number"))
```

…and catching one (`finally` runs but its value is discarded):

```text
try { -(if -(4,6) then 70 else 20, 45) }   % -(4,6) = -2 used as a bool test → "not a boolean"
catch [not a boolean] : 13 ;
finally : 200 ;                            % => 13
```

**Grammar** — `throw`, `try`, and the four exception keywords (each a single literal token so the grammar stays LL(1)):

```scheme
(expression ("throw" except) throw-exp)
(expression ("try" "{" expression "}"
             (arbno "catch" "[" except "]" ":" expression ";")
             (arbno "finally" ":" expression ";"))
            try-exp)
(except ("general") except-general)        ; + not-a-number / not-a-boolean / environment
```

**Data structures** — an exception is just another expressed value:

```scheme
(define-datatype exception exception? (Exception (msg string?)))
;; expval gains:  (excp-val (exn exception?))
```

**`value-of`** — exceptions are born at the error sites and propagate via two helpers:

```scheme
(define need-num                          ; "I need a number here"
  (lambda (v k)
    (cases expval v
      (excp-val (e) v)                     ; already an exception → pass it up unchanged
      (num-val (n) (k n))                  ; a number → continue with k
      (else (excp-val (Exception "not a number"))))))   ; wrong type → raise

(diff-exp (e1 e2)                          ; short-circuits on the first exception operand
  (need-num (value-of e1 env)
    (lambda (n1) (need-num (value-of e2 env)
      (lambda (n2) (num-val (- n1 n2)))))))

(let-exp (var e1 body)                     ; a throwing binding skips the body
  (let ((v1 (value-of e1 env)))
    (if (excp-val? v1) v1 (value-of body (extend-env var v1 env)))))

(throw-exp (excpt) (excp-val (Exception (except->msg excpt))))

(try-exp (exp1 excpts excptexps finexps)   ; body; first matching catch; finally always
  (let* ((r (value-of exp1 env))
         (h (if (excp-val? r) (handle-exn r excpts excptexps env) r)))
    (begin (run-finally finexps env) h)))
```

`apply-env` returns `(excp-val (Exception "environment"))` for an unbound variable (instead of
`eopl:error`); `handle-exn` runs the first `catch` whose message matches and otherwise returns the
exception unchanged, so it keeps propagating.

**Key ideas**

- **Exceptions are values.** `value-of` may return an `excp-val`; the whole interpreter is written to
  notice one and get out of the way. No host-language control flow is used.
- **`need-num` / `need-bool`** centralize the "propagate-else-extract-else-raise" rule, so each
  arithmetic/condition branch stays one line and short-circuits automatically.
- **`finally` always runs** — because everything is plain value passing, "always" is just "evaluate
  it before returning the result"; no `dynamic-wind` is needed. A `catch` handler that itself
  `throw`s propagates naturally (its `value-of` is another `excp-val`).
- **No top-level handler** — an uncaught exception is simply the program's result, so
  `value-of-program` is unchanged.
