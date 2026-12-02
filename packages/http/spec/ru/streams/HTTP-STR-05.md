# HTTP-STR-05. Ошибки потока бросаются

[English version](../../en/streams/HTTP-STR-05.md)

`MUST` · `сделано`

Ошибки бросаются из цикла как `HttpError` (статус ошибки, ответ не event stream, упавший хук); отмена и `break`
закрывают соединение и завершают цикл без ошибки.

Проверяют:

- [Unit: Http.sse.error.status](../../../tests/Unit/Http/Http.sse.error.status.test.ts)
- [Unit: Http.sse.not-event-stream](../../../tests/Unit/Http/Http.sse.not-event-stream.test.ts)
- [Unit: Http.sse.abort](../../../tests/Unit/Http/Http.sse.abort.test.ts)
- [Unit: Http.sse.break](../../../tests/Unit/Http/Http.sse.break.test.ts)
