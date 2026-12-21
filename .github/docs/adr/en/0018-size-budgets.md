# 0018. A package may set a size budget instead of its competitors

[Русская версия](../ru/0018-size-budgets.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

[0016](0016-size-tests.md) made the competitors the budget: a Size test fails when the package is not smaller than
each of them. For http that meant "smaller than ofetch, ky and axios". A survey of the clients of 2026 found smaller
ones, measured the same way (esbuild for the browser, min + gzip 9, 2026-12-03): redaxios 0.5.1 937 B, up-fetch
2.6.3 1680 B, wretch 3.0.9 1779 B, ofetch 2.0.0-alpha.3 2386 B, xior 0.8.5 3255 B, against the http core of
3960 B. They are small because they leave out what the http core has (retries, hooks, a fluent request, a chain of
decoders), not because they do the same in fewer bytes. Chasing the smallest of them would push features out of the
core for the number alone, and a beta release of another library could turn CI red overnight. What has to be stopped
is needless growth.

## Decision

- A package may set a **size budget** in its specification: a number of bytes, min + gzip 9, measured as in
  [0016](0016-size-tests.md). Its Size tests fail when it is over the budget
  (`expect(size).toBeLessThanOrEqual(budget)`).
- The competitors are still measured and logged next to the package in the same table, and the documentation shows
  them, but they do not gate CI.
- http sets its budgets in [HTTP-NFR-01](../../../../packages/http/spec/en/quality/HTTP-NFR-01.md): the core
  4096 B, each plugin 1536 B over the core, the core with every plugin 10240 B.
- Raising a budget is a decision: an ADR of the package with the numbers. A feature that does not fit goes into a
  plugin.
- A package without a budget keeps the rule of [0016](0016-size-tests.md): smaller than its competitors.

## Consequences

The size of http is bounded by numbers of its own: CI goes red when the package grows, not when another library
ships a smaller release. The margin is visible (3960 B of 4096 B for the core today), so a pull request that spends it
shows what it buys. The project no longer claims to be the smallest client; the documentation compares sizes and says
what each client leaves out.

## Alternatives considered

- Keep "smaller than every competitor": the core would have to drop retries and hooks to reach 1.7 KB, and CI
  would depend on releases of other libraries.
- Keep "smaller than ofetch" only: the same dependency on one library; ofetch 2 at 2.4 KB would move the line by
  1.5 KB at once.
- A budget relative to a competitor ("ofetch plus 10 %"): still moves with someone else's releases.
