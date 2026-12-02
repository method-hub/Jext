# HTTP-STR-03. Переподключение

[English version](../../en/streams/HTTP-STR-03.md)

`MUST` · `сделано`

`.reconnect(n | options)` переподключается после обрыва или сетевой ошибки с `Last-Event-ID`, через 1000 мс или
последнее `retry:`; `n` считает переподключения подряд; конец потока и 204 завершают цикл без переподключения.

Проверяют:

- [Unit: Http.sse.reconnect](../../../tests/Unit/Http/Http.sse.reconnect.test.ts)
- [Unit: Http.sse.reconnect.exhausted](../../../tests/Unit/Http/Http.sse.reconnect.exhausted.test.ts)
- [Unit: Http.sse.reconnect.end](../../../tests/Unit/Http/Http.sse.reconnect.end.test.ts)
- [Integration: Http.sse.reconnect](../../../tests/Integration/Http/Http.sse.reconnect.test.ts)
- урок [81.sse.reconnect](../../../examples/81.sse.reconnect/ru.md)
