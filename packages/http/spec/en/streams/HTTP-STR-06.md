# HTTP-STR-06. Client settings apply to a stream

[Русская версия](../../ru/streams/HTTP-STR-06.md)

`MUST` · `done`

`baseUrl`, `headers` and `hooks` of the client apply to a stream, and `beforeRequest` runs for every connection.

Proved by:

- [Unit: Http.sse.extend](../../../tests/Unit/Http/Http.sse.extend.test.ts)
- [Unit: Http.sse.hooks.reconnect](../../../tests/Unit/Http/Http.sse.hooks.reconnect.test.ts)
