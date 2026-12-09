---
source: blearning/openu-cs/programming-languages/_index.md
---
A study summary for the Open University _Programming Languages_ course, built on **EOPL**
(_Essentials of Programming Languages_). The course teaches **Scheme**, then uses it to build a
series of small languages by writing interpreters; each language is described as what it _adds or
changes_ versus the previous, so **LET** is explained in full and the rest are deltas.

Note: Here is a very good summary, which was helpful when building this summary: — https://summary-of-programming-languages.pages.dev/

This document has two main parts, plus an appendix:

- **[Learning the course](#learning-the-course)** — the bulk of the material: Scheme, then the
  interpreters chapter by chapter (Foundations → Ch.3 → Ch.4 → Ch.7). Read this to learn.
- **[Preparing for the exam](#preparing-for-the-exam)** — focused revision for the two exam question
  types: **feature development** (questions 1–2) and **type inference** (question 3). Pulls together
  the [feature-development toolkit](#important) (overview → grammar → interpreter + SDK) and the
  by-hand inference method.
- **[Appendix — variants & optimizations](#appendix--variants--optimizations)** — side branches off
  the main path (a scoping exercise, LEXADDR, call-by-reference, call-by-need).

**Study tooling in this repo** — three things make revision faster, each aimed at an exam question:

- **`main.py`** — a harness for the _feature-development_ drill (Q1–Q2). `init` a throwaway copy of a
  language, hand-edit it, and `test` it against its Racket suite in seconds, so you rehearse the exact
  exam motion — wiring a construct through grammar → interp → data-structures — instead of copying
  files around. Reference in [Part 1](#part-1--features-development-questions-1--2).
- **[[features|features.md]]** — a catalogue of worked language extensions, each a small annotated
  diff: a bank of _solved_ feature-development problems to read, replay, and learn the patterns from.
- **`infer`** — `python3 main.py infer '<prog>'` prints the full Hindley–Milner derivation step by
  step, so you can check your by-hand type-inference work for Q3 against the tool. Reference in
  [Part 2](#part-2--type-inference-question-3).

**The Mamans (course assignments).** The graded assignments split into two kinds, and each maps onto a
part of this doc. The early ones drill **Scheme itself** — for those, work from the [Scheme](#scheme)
introduction under _Learning the course_. The later ones are **feature development** or **type
inference**, exactly the shape of the exam — for those, use [Preparing for the exam](#preparing-for-the-exam)
([feature work](#part-1--features-development-questions-1--2) /
[inference](#part-2--type-inference-question-3)). Several solved feature Mamans are captured as diffs in
[[features|features.md]].
