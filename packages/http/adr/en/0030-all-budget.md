# 0030. http: the budget of the core with every plugin is 12 KB

[Русская версия](../ru/0030-all-budget.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

HTTP-NFR-01 bounds the core with every plugin by 10240 bytes min + gzip. Four plugins
([0027](0027-auth-queue-paginate-mock-plugins.md)), the additions to the request API ([0028](0028-request-dx.md)) and
groups of requests ([0029](0029-request-groups.md)) brought it to 10949 bytes. Dan decided to finish the features first
and then settle the budget. ky 2.2.0 alone is 10947 bytes and has no cache, queue, groups, pages, auth, mocks, schema,
SSE, NDJSON or progress; axios is 22574.

## Decision

The budget of the core with every plugin is 12288 bytes. The budgets of the core (4096 bytes) and of one plugin over the
core (2048 bytes, [0026](0026-plugin-budget.md)) do not change: an app pays only for what it installs.

## Consequences

- The Size test of `all` checks 12288 bytes; HTTP-NFR-01, the repository `AGENTS.md`, `ARCHITECTURE.md` and the size
  texts say so.
- 1339 bytes of margin are left for new plugins; a plugin that does not fit makes the next budget a decision again.

## Alternatives considered

- Shortening the code of sse, cache, ndjson and queue to save about 700 bytes: slower to write and harder to read, for
  a number no app downloads (no app installs every plugin).
- No budget for `all`, only a logged size: the sum of the plugins would grow without a check.
