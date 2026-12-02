# HTTP-STR. Streams

[Русская версия](../ru/streams.md)

Responses read while they arrive: Server-Sent Events and NDJSON.

## HTTP-STR-01

`MUST` · `done`

`http.sse(url, options?)` returns a lazy, immutable `AsyncIterable<ServerEvent<T>>`; every `for await` opens its own
connection.

Proved by:

- [Unit: Http.sse.events](../../tests/Unit/Http/Http.sse.events.test.ts)
- [Unit: EventStream](../../tests/Unit/Request/EventStream/)
- lesson [80.sse.read](../../examples/80.sse.read/en.md)

## HTTP-STR-02

`MUST` · `done`

A stream can be a GET or a POST with a body and any headers, which `EventSource` cannot do.

Proved by:

- [Integration: Http.sse.post](../../tests/Integration/Http/Http.sse.post.test.ts)
- lesson [82.sse.post](../../examples/82.sse.post/en.md)

## HTTP-STR-03

`MUST` · `done`

`.reconnect(n | options)` reconnects after a drop or a network error with `Last-Event-ID`, after 1000 ms or the last
`retry:`; `n` counts reconnects in a row; the end of the stream and a 204 end the loop without reconnecting.

Proved by:

- [Unit: Http.sse.reconnect](../../tests/Unit/Http/Http.sse.reconnect.test.ts)
- [Unit: Http.sse.reconnect.exhausted](../../tests/Unit/Http/Http.sse.reconnect.exhausted.test.ts)
- [Unit: Http.sse.reconnect.end](../../tests/Unit/Http/Http.sse.reconnect.end.test.ts)
- [Integration: Http.sse.reconnect](../../tests/Integration/Http/Http.sse.reconnect.test.ts)
- lesson [81.sse.reconnect](../../examples/81.sse.reconnect/en.md)

## HTTP-STR-04

`MUST` · `done`

`data` is a string; `.json<T>()` parses it, and data that is not JSON ends the stream with an `HttpError`.

Proved by:

- [Unit: Http.sse.json](../../tests/Unit/Http/Http.sse.json.test.ts)
- [Unit: Http.sse.json.invalid](../../tests/Unit/Http/Http.sse.json.invalid.test.ts)

## HTTP-STR-05

`MUST` · `done`

Errors are thrown from the loop as `HttpError` (an error status, a response that is not an event stream, a failed hook);
an abort and `break` close the connection and end the loop without an error.

Proved by:

- [Unit: Http.sse.error.status](../../tests/Unit/Http/Http.sse.error.status.test.ts)
- [Unit: Http.sse.not-event-stream](../../tests/Unit/Http/Http.sse.not-event-stream.test.ts)
- [Unit: Http.sse.abort](../../tests/Unit/Http/Http.sse.abort.test.ts)
- [Unit: Http.sse.break](../../tests/Unit/Http/Http.sse.break.test.ts)

## HTTP-STR-06

`MUST` · `done`

`baseUrl`, `headers` and `hooks` of the client apply to a stream, and `beforeRequest` runs for every connection.

Proved by:

- [Unit: Http.sse.extend](../../tests/Unit/Http/Http.sse.extend.test.ts)
- [Unit: Http.sse.hooks.reconnect](../../tests/Unit/Http/Http.sse.hooks.reconnect.test.ts)

## HTTP-STR-07

`MUST` · `planned`

An NDJSON response is read line by line while it arrives: `ndjson<T>(url, options?)` returns a lazy `AsyncIterable<T>`
read with `for await`, with the same chain as `sse()`, from the plugin `@metapraxis/jext-http/ndjson`.

## HTTP-STR-08

`MUST` · `planned`

`sse()` comes from the plugin `@metapraxis/jext-http/sse`.
