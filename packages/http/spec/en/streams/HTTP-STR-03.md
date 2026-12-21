# HTTP-STR-03. Reconnect

[Русская версия](../../ru/streams/HTTP-STR-03.md)

`MUST` · `done`

`.reconnect(n | options)` reconnects after a drop or a network error with `Last-Event-ID`, after 1000 ms or the last
`retry:`; `n` counts reconnects in a row; the end of the stream and a 204 end the loop without reconnecting. A wait
longer than a timer holds (about 24.8 days) is not waited for: the drop throws.

Proved by:

- [Unit: Http.sse.reconnect](../../../tests/Unit/Http/Http.sse.reconnect.test.ts)
- [Unit: Http.sse.reconnect.exhausted](../../../tests/Unit/Http/Http.sse.reconnect.exhausted.test.ts)
- [Unit: Http.sse.reconnect.end](../../../tests/Unit/Http/Http.sse.reconnect.end.test.ts)
- [Unit: Reconnection.allows.retry-field.too-long](../../../tests/Unit/Delivery/Reconnection/Reconnection.allows.retry-field.too-long.test.ts)
- [Integration: Http.sse.reconnect](../../../tests/Integration/Http/Http.sse.reconnect.test.ts)
- lesson [81.sse.reconnect](../../../examples/81.sse.reconnect/en.md)
