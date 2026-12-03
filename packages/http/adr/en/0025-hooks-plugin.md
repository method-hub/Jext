# 0025. http: hooks move into the hooks plugin

[Русская версия](../ru/0025-hooks-plugin.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

After the retries ([0024](0024-retry-plugin.md)) the hooks were the next feature in the core that many apps never
use: `HookRunner` and its calls took about 220 of 3415 bytes min + gzip. Dan decided to move them into a plugin as
well; the auth plugin planned next builds on them.

## Decision

- A plugin `hooks` (`@metapraxis/jext-http/hooks`, export `hooks`, feature `'hooks'`) adds the option
  `hooks?: Installed<'hooks', F, Hooks>` of `ClientOptions`.
- A new part of `Extension`, `hook(hooks, request, send)`, and `Kit.hook()` to reach it. `Http` keeps one `Hooks`
  object per `extend()` (the oldest first) instead of a `HookRunner`; `Http.hook()` sends a request straight away when
  the list is empty, and otherwise hands it to the part with `send` (`transmit()`, or `fetch` in `Http.exchange()` for
  a connection of `http.sse()` and `http.ndjson()`). Without the plugin, hooks given from JavaScript fail the request
  with `Kit.missing('hooks')` before anything is sent.
- `HookRunner` moves to the plugin side with `run(hooks, request, send)`, which joins the hooks of every client of the
  chain; `concat()` and `idle()` are gone. The order, the errors and the cancel of a replaced body do not change.

## Consequences

- The core shrinks from 3415 to 3194 bytes; the plugin is 0.25 KB.
- Breaking (0.x, minor): `hooks` need `http.extend({ use: [hooks] })`. Lesson 52 installs the plugin.
- The smaller core shares less with the plugins under gzip, so their sizes over the core grow a little: `sse` is
  1.53 KB, over the budget of 1.5 KB without growing itself; the budget of a plugin goes to 2 KB in
  [0026](0026-plugin-budget.md).
- `Extension` has eight parts. The jext aggregator needs `@metapraxis/jext/hooks` in its own pull request.

## Alternatives considered

- Keep the hooks in the core: they cost nothing at runtime without hooks, but every bundle carries them.
- Merge the hooks of `extend()` in the core as before (`concat()`): the arrays are joined in the plugin instead, so
  the core keeps only a list.
