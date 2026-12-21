# 0019. Scenario tests: real faults, run only on the way to main

[Русская версия](../ru/0019-scenario-tests.md)

- Status: accepted
- Date: 2026-12-21
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude Opus 5.5 (Claude Code)

## Context

The experiments of 2026-12-05 (issues #94–#99) found bugs that no test type caught: a retry that slipped past the rate
of the queue, broken XML handed to the app as data, a `Retry-After` of a day that was slept through, pages that linked
in a loop. Each test type checks one slice under normal conditions; none puts the whole client under the faults of a
real network and a real backend at once: cut streams, a killed process, a thousand callers, a hostile payload. Issue
#100 asked for such a suite.

These tests are slow (a run takes minutes, some start child processes or hold a server for seconds) and depend on
timing, so they cannot gate every pull request.

## Decision

- A seventh test type, **scenario**: `packages/<pkg>/tests/Scenario/<Group>/<Scenario>/<Scenario>.<invariant>.test.ts`.
  A group is a kind of fault (Integrity, Load, Network, Security, Formats, Streams, Lifecycle, Client, Browser); a
  scenario is one situation of a real app; the file name ends with the invariant that must hold.
- Every scenario file starts with a header comment: `Scenario <id> · <Name> · invariant: <invariant>`, then
  **What happens**, **What must hold**, **Why**, **Covers** (the requirements and plugins it touches).
- A scenario runs the public API against real systems: a local `node:http` server that cuts, stalls, floods or lies,
  a child process that is killed, a real browser. It checks only Jext, never a competitor.
- `npm run tests:scenario` runs the Node scenarios (project `scenario` of `vitest.config.ts`, one file at a time,
  a timeout of two minutes); `npm run tests:scenario:browser` the browser ones (`vitest.browser.config.ts --mode
  scenario`, in Chromium, Firefox and WebKit). Neither is part of `npm run tests` or of the pre-push hook.
- The workflow `scenario.yml` runs both only on a pull request into `main` and on a push to `main`, not on every pull
  request into `develop`.
- A bug found by a scenario is fixed in its own pull request with its unit or feature test; the scenario lands with or
  after the fix, never red.

## Consequences

- The suite starts with 35 scenarios of http in 38 files (31 in Node, 4 in a browser); they found five bugs, fixed in #122, #125–#128, and
  the missing charsets, solved by the charset plugin (#129).
- A release cannot pass a broken invariant: `develop` → `main` waits for the scenarios.
- A scenario that turns flaky is fixed at once: it is a gate of the release.

## Alternatives considered

- **Scenarios on every pull request**: minutes added to every run, and a flaky timing would block unrelated work.
- **A nightly run**: finds a fault a day after it landed, without telling which pull request caused it.
- **Comparing with axios and the others**: the experiments did it once; the suite guards Jext's own invariants.
