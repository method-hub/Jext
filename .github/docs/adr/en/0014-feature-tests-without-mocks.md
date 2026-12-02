# 0014. Feature tests run a whole slice without mocks

[Русская версия](../ru/0014-feature-tests-without-mocks.md)

- Status: accepted
- Date: 2026-12-02
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

[0005](0005-test-taxonomy.md) defined a feature test as "parts working together" and said nothing about mocks. In
http the feature tests (`Feature/Bootstrap/`) run the whole parser chain but replace `fetch` with `vi.spyOn`, so the
network, the transports and the headers a real server sends are never part of the slice. Only the lesson tests run
against a real server. A unit test already checks one module with stubs, and an integration test one module against
an outside system, so a feature test that mocks the outside world checks less than its name promises.

## Decision

A feature test runs a whole slice of a package through its public API, from the call to the result, with nothing
replaced: no `vi.spyOn`, `vi.mock` or fake globals. For http that means real requests through `http` to a local
`node:http` server that the test file starts in `beforeAll` on port `0` and closes in `afterAll`, as integration
tests do ([http 0003](../../../../packages/http/adr/en/0003-local-test-server.md)). In the root, a feature test runs
several packages together the same way. Tests still never reach the internet. The difference between the types:
unit is one module with stubs, integration is one module against an outside system, feature is the whole package
from its public API to the outside system.

The existing `Feature/Bootstrap/` tests of http move to the local server in their own pull request; until then
every new feature test follows this rule.

## Consequences

A feature test proves what a user gets, including transports, headers and streams as a server sends them. Feature
tests get slower (a server per file) and each file repeats about 20 lines of server code, because test files are
self-contained. Behaviour that a server cannot produce on demand (a fake `XMLHttpRequest`, a timer) stays in unit
tests.

## Alternatives considered

- Keep mocks in feature tests: the slice stops at `fetch`, and the type means "unit tests of a bigger module".
- One shared server for all feature tests (`globalSetup`): files stop being self-contained, as in http 0003.
- Move the `Bootstrap` tests to integration: integration checks one module, not the whole public API.
