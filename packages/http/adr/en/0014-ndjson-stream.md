# 0014. http: `http.ndjson()` reads NDJSON line by line, without reconnects

[Русская версия](../ru/0014-ndjson-stream.md)

- Status: accepted
- Date: 2026-12-02
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

Servers stream NDJSON (`application/x-ndjson`, JSON Lines): log tails, long exports, the output of models. The
`ndjson` plugin read such a response only as a whole array, after the last line had arrived. fetch, ky, ofetch and
axios give the body as a stream at best, and the caller splits and parses the lines by hand
([HTTP-STR-07](../../spec/en/streams/HTTP-STR-07.md) was `planned`).

## Decision

- The `ndjson` plugin adds `http.ndjson<T>(url, options?)`. It returns `NdjsonRequest<T>`, a lazy, immutable
  `AsyncIterable<T>` like the stream of `http.sse()`: `for await` opens a connection and gets one parsed value per
  line as soon as the line arrives. The method is typed only on a client with the plugin (`Feeding` in `Http<F>`);
  without it a call throws `HttpError('No plugin adds "ndjson"…')`.
- The chain is that of `http.sse()` without `reconnect()` and `json()`: `method`, `headers`, `query`, `body`,
  `signal`. Every line is JSON already, and NDJSON has no event id: a new connection would start the stream again
  and give the lines twice, so a drop is an error and the application decides what to do.
- Errors are thrown from the loop, as for `http.sse()` (ADR 0009): an error status (the client's `HttpError`), a line
  that is not JSON, a dropped connection. `break`, `return` and the signal close the connection without an error.
  The `Content-Type` of the answer is not checked; the lines are.
- The request goes through `Kernel.exchange()`, so `baseUrl`, the headers and the hooks of the client apply;
  `timeout`, `retry` and `dedupe` do not. It asks for `application/x-ndjson` unless `Accept` is set.
- Code: `NdjsonStream` (the stream object), `Feed` (reads through the client), `NdjsonParser.values()` (lines from
  chunks), and `StreamInit`, which `EventStream` now shares: merging headers, the URL with the query, the
  `RequestInit` with the `Accept` of the stream, the failing iterator.

## Consequences

- The core grows by 32 bytes (`Http.ndjson()`, `Kit.feed()`): 3.87 KB min + gzip, still under ofetch (3.95 KB). The
  ndjson plugin adds 0.79 KB instead of 0.12 KB; `sse` 1.34 KB instead of 1.30 KB (`StreamInit` is a separate
  class); the core with every plugin is 7.41 KB, under ky (10.69 KB) and axios (21.71 KB). No competitor has an
  NDJSON stream.
- `.as('ndjson')` and the automatic detection keep reading a whole response into an array.
- A new lesson, `83.ndjson.stream`, shows the same loop with fetch, XMLHttpRequest, axios, ky and ofetch.

## Alternatives considered

- `.reconnect()` as for `http.sse()`: without an id to resume from, a reconnect repeats the lines; rejected.
- `.json()` and string lines: NDJSON lines are JSON by definition; a caller who wants text reads `.as('text')`.
- A method of the request object (`http.get(url).stream()`): it would carry `as()`, `schema()`, `retry()`,
  `timeout()` and progress, which a stream does not have; rejected, as for `http.sse()` in ADR 0009.
- A separate `ndjson-stream` plugin: one format, one plugin; an app that reads NDJSON installs `ndjson` once.
- Keeping the request building inside `EventStream` and copying it into `NdjsonStream`: sse stays 40 bytes smaller,
  but the code is twice and the full set is bigger; rejected.
