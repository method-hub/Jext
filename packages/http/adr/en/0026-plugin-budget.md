# 0026. http: the budget of a plugin is 2 KB

[Русская версия](../ru/0026-plugin-budget.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

HTTP-NFR-01 gives a plugin 1536 bytes over the core, measured as the size of the core with the plugin minus the size
of the core, both minified and gzipped (repository ADR 0018). Gzip finds repeats across the whole bundle, so a plugin
is cheaper over a core that shares its words. Moving retries and hooks out of the core ([0024](0024-retry-plugin.md),
[0025](0025-hooks-plugin.md)) made the core 839 bytes smaller and every plugin a little larger by this measure without
a change to its code: `sse` went from 1.43 KB to 1.53 KB (1567 bytes), while the core with `sse` went from 5.37 KB to
4.65 KB.

## Decision

The budget of one plugin over the core is 2048 bytes. The budgets of the core (4096 bytes) and of the core with every
plugin (10240 bytes) do not change.

## Consequences

- The Size test of plugins checks 2048 bytes; HTTP-NFR-01 and the size texts say so.
- The largest plugin, `sse`, has about 480 bytes of margin; the core with every plugin stays bounded by 10240 bytes.

## Alternatives considered

- Keep 1536 bytes and shrink `sse` by 32 bytes: work on code that did not grow, for a number that moves with the core.
- Budget the core with one plugin (4096 + 1536 bytes): the measure no longer moves with the core, but it reads less
  plainly than "a plugin adds at most N".
