# 0008. collection: every method races the libraries, function against functions, wrapper against wrappers

[Русская версия](../ru/0008-performance-contract.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

The goal of the package is to be faster than lodash, es-toolkit, remeda and ramda (root `AGENTS.md`, Goal), but
only about ten methods had a performance test, and the tests only logged tables: a slower method passed. The
libraries also come in two forms. A bare function (`lodash.chunk(array, 3)`) does not create a wrapper; a chain
(`_(array).chunk(3).value()`, `pipe(array, chunk(3))`) does. Comparing our wrapper with their bare function is
unfair to us, comparing our function with their chain is unfair to them.

## Decision

- Every method that has an analogue in at least one library gets a performance test, `tests/Performance/
  <Type><Layer>.<method>.perf.test.ts`, at 10, 1 000 and 100 000 items.
- Two races per test: the jext function against the bare functions of the libraries, and the jext wrapper against
  the wrappers and pipes (`_()`, remeda `pipe`, ramda `pipe`). A library without the method, or without that form,
  is not in that race. A method with no analogue at all (`shuffle`, `scan`, `findMap`, `splice`, `fill`…) is not
  measured.
- A write (`push`, `sort`, `reverse`…) is measured on the mutable wrapper (ADR 0003): that is the mode for writes.
  The immutable wrapper and the native method are shown in the table for reference and never fail the test.
- jext must reach at least 0.9 of the best competitor's ops/sec; otherwise the test fails and names who is faster
  and by how much. The 10% covers the noise of one run.
- The semantics stay native: holes, `thisArg`, the arguments of callbacks are not dropped to win a race. Every
  variant must return the same value (`toEqual`), so a variant cannot win by doing less.
- The races run through one shared runner, `tests/Performance/support/race.ts`. This is an exception to the rule
  that test files are self-contained: about eighty files would otherwise repeat the same forty lines.
- The failure is local. `npm run tests:performance` runs the files one at a time (`--no-file-parallelism`: files in
  parallel skew the numbers about twice) and fails when jext is slower; it is not a CI check, because timings on a
  shared runner are not stable. A pull request that changes a measured method puts the numbers in its description.

## Consequences

- A slower method is a red test, not a number nobody reads; the list of slow methods is the work list.
- Adding a method with an analogue means adding its race.
- `tests/Performance/support/` is the only shared test code of the package.
- A full run takes about half an hour.

## Alternatives considered

- Compare everything with everything: the wrapper loses on small arrays by construction, the test says nothing.
- Fail in CI: timings on GitHub runners vary more than 10%, CI would be red at random.
- A copy of the runner in every file: eighty copies of one algorithm to keep in step.
