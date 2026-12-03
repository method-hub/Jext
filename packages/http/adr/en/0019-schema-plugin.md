# 0019. http: validation moves into the schema plugin

[Русская версия](../ru/0019-schema-plugin.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

ADR 0006 put `.schema()` into the core: every app paid for the Standard Schema check and `ValidationError`, also an app
that never validates. After the cache plugin (ADR 0018) the core was 4041 bytes min + gzip, 1 byte under ofetch
(4042), so no new feature of the core had room. A measurement of the core feature by feature gave the schema check 241
bytes, one of the few features that only some apps need. ky 2.2.0 validates in its core; ofetch 1.5.1 and axios 1.22.0
do not validate.

## Decision

- A plugin `schema` (`@metapraxis/jext-http/schema`), `{ name: 'schema', check }`, with the class `Validator`
  (`src/Delivery/Validator.ts`): the check that was `Http.validate()`, unchanged.
- `Extension.check` is the hook of the plugin, `Kit.check()` calls it and throws `Kit.missing('schema')` when no plugin
  adds it, like `Kit.open()` and `Kit.feed()`. `Http.success()` calls `Kit.check()` inside its `try`, so a missing
  plugin becomes `{ data: null, error }` and `send()` still never throws.
- `.schema()` moves from `RequestBase` into `RequestSchema`, added to `Chained` only when the client has the plugin;
  the `schema` option of a request and of `Decoding` becomes `Installed<'schema', F, StandardSchema>`.
- `ValidationError`, `StandardSchema` and the other schema types stay exported from the core: an app checks
  `error instanceof ValidationError` without importing the plugin.

## Consequences

- The core goes from 4041 to 3815 bytes (3.73 KB), 227 bytes under ofetch: room for the next feature of the core. The
  plugin is 0.28 KB; the core with every plugin grows by 0.06 KB, to 8.23 KB, for the hook.
- A breaking change of the public API: `http.get(url).schema(User)` on the core client no longer compiles, and a
  JavaScript caller gets `HttpError('No plugin adds "schema": …')`. The fix is one line,
  `const api = http.extend({ use: [schema] })`. While the package is `0.x` it is a minor version.
- `all` and the UMD file include the plugin, so `http.extend({ use: all })` and `<script>` users see no change.
- The lessons 40–42 install the plugin at the top of their jext variant. HTTP-SCH-05 records the requirement.

## Alternatives considered

- Keep `.schema()` in the core and raise the threshold (the core smaller than the smallest competitor plus a margin):
  the core would stop being the smallest; rejected.
- Find the bytes by tuning `tooling/PrivateNames.ts` for gzip: rejected in ADR 0018.
- Move `ValidationError` into the plugin too: a few bytes less, but `instanceof` would need a second import, and a type
  that a public signature names must be exported from the core; rejected.
- Move retry or hooks instead (423 and 186 bytes): nearly every app retries or adds a token, so most apps would install
  them back; rejected.
