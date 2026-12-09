---
source: blearning/openu-cs/software-tests/11-10-junit-tooling-reference-pitest-jacoco/_index.md
---
### Plain words

This section is the _practical_ toolkit — the actual Java tools that implement the ideas above. **JUnit** = the framework you write tests in (an `assert…` that throws if the program misbehaves). **Pitest** = the tool that automates mutation testing from §1 (it plants the mutants and runs your tests against each). **JaCoCo** = the tool that measures coverage from §2 (which lines/branches your tests actually ran). Exam questions here are usually "given this code and these tests, what does the tool report?" — so know how each tool _counts_.

**Key definitions.**

- **JUnit:** the Java unit-test framework. A test does: create the object → set up inputs → state the expected result → run the code → **assert** the result matches. A failed assertion throws `AssertionFailedError`; related tests group into _suites_.
- **Mutant / killed / survived / equivalent** and the **score `100·D/(N−E)`** — all defined in §1.
- **Pitest (PIT):** a JVM mutation-testing tool. It applies its default **mutators** (the tiny changes) to your compiled bytecode and re-runs your test suite once per mutant, reporting which survived.
- **JaCoCo:** a coverage tool. It has several counters (instruction / line / branch / complexity / method / class); the exam cares about **statement (line)** and **branch** coverage. Run with `mvn test jacoco:report`.

**JUnit assertions (write precisely).**

| Assertion                                                          | Use                                                        |
| ------------------------------------------------------------------ | ---------------------------------------------------------- |
| `assertEquals(expected, actual)`                                   | object/primitive equality (`.equals`)                      |
| `assertEquals(expected, actual, delta)`                            | **doubles/floats — MUST give a tolerance** (e.g. `1e-9`)   |
| `assertTrue(cond)` / `assertFalse(cond)`                           | booleans                                                   |
| `assertNull(actual)` / `assertNotNull(actual)`                     | null checks                                                |
| `assertSame(expected, actual)` / `assertNotSame(expected, actual)` | **reference identity (`==`)**, not value                   |
| `assertArrayEquals(exp, act)`                                      | array contents                                             |
| `assertThrows(Ex.class, exec)`                                     | code throws the expected exception (returns it to inspect) |
| `fail(msg)`                                                        | force failure (unreached-branch guards)                    |

**JUnit example (one method + one test).** Minimal shape — a test is **Arrange → Act → Assert**; `@Test` marks it, a failed assertion throws:

```java
static int abs(int x) { return x < 0 ? -x : x; }   // method under test
```

```java
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class AbsTest {
    @Test
    void abs_ofNegative_isPositive() {
        assertEquals(-3, abs(x));
    }
}
```

Scale up by adding **one `@Test` per behaviour** (a boundary like `abs(0)`, an error path via `assertThrows`, a `delta` on double `assertEquals`) — see the assertions table above; use `@BeforeEach` if several tests need the same setup.

**JaCoCo counters (denominators).**

- **Statement/line:** denominator = executable lines/instructions; a line covered if any instruction ran.
- **Branch:** denominator = branch outcomes = **2 per decision**. JaCoCo counts at **bytecode** → each atomic boolean in `&&`/`||` contributes its own pair. `if(A)` → 2; `if(A && B)` → 4.

**Worked example.** `f(y){  if(y>0) return 2*y; if(y<0) return -3*y; return 0; }` with tests `f(5)=10, f(-2)=6, f(0)=0`:

- `y>0→y>=0`: at `y=0` both return 0 ⇒ **equivalent**. `y<0→y<=0`: at `y=0` both return 0 ⇒ **equivalent**.
- `2*y→2/y`: `f(5)` → `2/5=0≠10` ⇒ **killed**. `-3*y→-3/y`: `f(-2)` → `-3/-2=1≠6` ⇒ **killed**.
- N=4, E=2, D=2 → **score 100×2/(4−2) = 100%**. State the survivors are equivalent; don't "fix" them.

**Exam patterns & gotchas.**

- **CONDITIONALS_BOUNDARY at an untested boundary value → often equivalent.** Always test the equality case to decide.
- `a*b→b*a`, `x+0→x`, mutating unreachable code ⇒ equivalent.
- **100% branch coverage ⇏ all mutants killed.** The _oracle_ is the assertion that decides pass/fail; a **weak oracle** runs the mutated line and the mutant even computes a _different_ value, but the assertion is too loose to notice — so the mutant survives despite full coverage. Typical sub-question: _"write a test that covers the mutated statement yet still passes on the mutant."_ Example — `int f(int x){ return x*2; }` with mutant `*→+` (so `f(3)` is 6 in the original, 5 in the mutant). The test `assertTrue(f(3) > 0)` executes the line but only checks the sign — `6>0` and `5>0` both hold ⇒ mutant survives. Fix: assert the exact value, `assertEquals(6, f(3))`, which sees `5 ≠ 6` ⇒ killed.
- Always put the **delta on double `assertEquals`**. Score denominator is **N − E**, never N.
