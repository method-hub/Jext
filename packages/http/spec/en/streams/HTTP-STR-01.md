# HTTP-STR-01. `http.sse()` is a lazy async iterable

[Русская версия](../../ru/streams/HTTP-STR-01.md)

`MUST` · `done`

`http.sse(url, options?)` returns a lazy, immutable `AsyncIterable<ServerEvent<T>>`; every `for await` opens its own
connection.

Proved by:

- [Unit: Http.sse.events](../../../tests/Unit/Http/Http.sse.events.test.ts)
- [Unit: EventStream](../../../tests/Unit/Request/EventStream/)
- lesson [80.sse.read](../../../examples/80.sse.read/en.md)
