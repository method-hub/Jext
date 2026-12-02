# HTTP-STR-04. Event data and `.json()`

[Русская версия](../../ru/streams/HTTP-STR-04.md)

`MUST` · `done`

`data` is a string; `.json<T>()` parses it, and data that is not JSON ends the stream with an `HttpError`.

Proved by:

- [Unit: Http.sse.json](../../../tests/Unit/Http/Http.sse.json.test.ts)
- [Unit: Http.sse.json.invalid](../../../tests/Unit/Http/Http.sse.json.invalid.test.ts)
