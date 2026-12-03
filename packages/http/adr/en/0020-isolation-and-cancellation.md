# 0020. http: the key of shared requests, `clearCache()` and the abort on every path

[Русская версия](../ru/0020-isolation-and-cancellation.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

A review of the package by Codex (findings A01, A04, A06, D04) showed four places where a request escaped its caller:

- The key of dedupe and of the cache was the method, the URL and the headers. A request with `credentials: 'include'`
  and one with `'omit'` shared one response, so data read with cookies could reach a caller without them (A01).
- A cache hit ignored a signal that had already aborted and returned data, while every other path failed (A04).
- The timeout of an attempt replaced the signal of a `Request` object given to `send()`: aborting that `Request` did
  not stop it (A06).
- Dedupe stopped listening to a caller's signal when the headers arrived, so an abort while the body was coming was lost
  and the caller got the data (D04).

Cookies are not visible to the plugin at all: the browser adds them after `fetch`. TanStack Query (`queryClient.clear()`),
Apollo (`clearStore()`) and RTK Query (`resetApiState()`) leave it to the app to clear the cache when the user changes.

## Decision

- `Inflight.key()` adds `credentials`, `mode`, `cache` and `redirect` of `RequestInit` to the method, the URL and the
  headers. Both plugins use it.
- A client with the cache plugin gets `clearCache()` (interface `Caching`, in the type only when `'cache'` is a feature).
  It calls `clear()` down the chain of sharings (`Sharing.clear()`, new): `Store` drops its entries, replaces its
  `Inflight` and raises a generation, so a response asked for before the call is returned to its caller but not stored;
  `Inflight` forgets its requests in flight. The docs say when to call it: on sign-in and sign-out in a browser, and a
  client with the cache per incoming request on a server.
- A signal that has already aborted fails every path with its reason, a cache hit included (`Store.answer()`).
- `Delivery.send()` joins the timer of an attempt with `init.signal`, or with the signal of the `Request` when `init` has
  none.
- `Inflight` keeps every caller until the body of the shared response is read to its end: it reads that body itself, so
  the copies do not keep it in memory, and only then stops listening to the signals. The last caller to leave, before or
  after the headers, aborts the shared request. `Http.success()` checks the caller's signal after the body is decoded, so
  a caller that aborted after the headers gets an `HttpError` with an `AbortError` in `cause`, as without dedupe.

## Consequences

- The core grows by 31 bytes min + gzip (3815 → 3846; ofetch 4042): `clearCache()`, the check after decoding and the
  signal of a `Request`. The rest lives in the plugins.
- `Sharing` has a second method: a plugin that adds a sharing implements `clear()` and passes it on to `next`.
- Requests that differ only in `credentials` or `mode` are no longer shared or stored together; that is the point.
- The option `sameOrigin` (finding R01) is decided separately: in the core it costs about 120 bytes.

## Alternatives considered

- Put the cookies into the key: the plugin cannot read them; the browser sets them after `fetch`.
- Copy every caller's body through its own stream to honour its signal: the copy loses `url` and `redirected`.
- Return the cached data to an aborted signal (the old behaviour): one path would not behave like the others.
