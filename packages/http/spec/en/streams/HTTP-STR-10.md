# HTTP-STR-10. A loop that stops early closes the connection

[Русская версия](../../ru/streams/HTTP-STR-10.md)

`MUST` · `done`

`break`, `return` or an error in a `for await` over events or NDJSON values closes the body and the connection, also
when the event stream came as `data` of `get()` and not from `http.sse()`.

Proved by:

- [Unit: SseParser.wrap.break](../../../tests/Unit/Parsers/SseParser/SseParser.wrap.break.test.ts),
  [NdjsonParser.values.break](../../../tests/Unit/Parsers/NdjsonParser/NdjsonParser.values.break.test.ts)
- [Feature: Http.sse.chain.break](../../../tests/Feature/Http/Http.sse.chain.break.test.ts),
  [Http.ndjson.stream.break](../../../tests/Feature/Http/Http.ndjson.stream.break.test.ts)
- [Integration: Http.sse.break](../../../tests/Integration/Http/Http.sse.break.test.ts)
