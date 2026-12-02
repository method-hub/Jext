# HTTP-STR-01. `http.sse()` — ленивый асинхронный итератор

[English version](../../en/streams/HTTP-STR-01.md)

`MUST` · `сделано`

`http.sse(url, options?)` возвращает ленивый неизменяемый `AsyncIterable<ServerEvent<T>>`; каждый `for await` открывает
своё соединение.

Проверяют:

- [Unit: Http.sse.events](../../../tests/Unit/Http/Http.sse.events.test.ts)
- [Unit: EventStream](../../../tests/Unit/Request/EventStream/)
- урок [80.sse.read](../../../examples/80.sse.read/ru.md)
