# 0024. http: retries move into the retry plugin

[Русская версия](../ru/0024-retry-plugin.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

The core is a microkernel (ADR 0012): it reads JSON and text, and everything not every app needs is a plugin. Retries
were the largest feature left in it: `RetryPolicy` and the loop of `Delivery` took 423 of 4033 bytes min + gzip.
Most requests are sent once; an app that repeats them knows it. Dan decided to keep only the base in the core and
to move retries out, as the parsers were moved out before. Timeouts, query, `.as()` and `baseUrl` stay: they are small
and almost every app uses them.

## Decision

- A plugin `retry` (`@metapraxis/jext-http/retry`, export `retry`, feature `'retry'`) adds `.retry()` to a request
  (`RequestRetry`, in `Chained` only when the client has the feature) and the option
  `retry?: Installed<'retry', F, Retry>` of `ClientOptions` and of a request.
- A new part of `Extension`, `retry(request, retry, transport)`, and `Kit.retry()` to reach it. `Http.run()` wraps the
  transport the client picked with the timeout of an attempt (`Delivery.send(request, timeout, transport)`) and hands
  it to the part when `retry` is set, so every attempt gets its own timer. Without `retry` the core sends the request
  once and needs no plugin; with it and without the plugin `Kit.missing('retry')` fails the request before anything
  is sent.
- `Delivery` keeps one attempt with its timeout. The loop, the waits and the cancel of a repeated body move into
  `Retrying` (plugin side); `RetryPolicy` stays as it was and is bundled only with the plugin.
- `export const http` is marked `/* @__PURE__ */`, so a bundle that imports only a type or `HttpError` drops the
  client.

## Consequences

- The core shrinks from 4033 to 3415 bytes (ofetch 1.5.1: 4042). The plugin is 0.68 KB. A plugin measured alone over
  the core looks a little larger, because the smaller core shares fewer words with it: `sse` went from 1.43 KB to
  1.50 KB, and its wait was simplified to stay within 1.5 KB.
- Breaking (0.x, minor): `.retry()` and the `retry` option need `http.extend({ use: [retry] })`. Lessons 60 and 61
  install the plugin.
- `Extension` has seven parts. The jext aggregator needs `@metapraxis/jext/retry` in its own pull request.
- The hooks follow in their own plugin (a separate ADR).

## Alternatives considered

- Keep retries in the core: 423 bytes for a feature many apps never turn on.
- A general `deliver` part that replaces the whole delivery: the timeout would move with it, and a plugin would have
  to rebuild it.
- Make `.retry()` a hook: hooks cannot repeat an attempt or wait between attempts.
