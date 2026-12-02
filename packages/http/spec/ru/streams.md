# HTTP-STR. Потоки

[English version](../en/streams.md)

Ответы, которые читаются, пока приходят: Server-Sent Events и NDJSON.

## HTTP-STR-01

`MUST` · `сделано`

`http.sse(url, options?)` возвращает ленивый неизменяемый `AsyncIterable<ServerEvent<T>>`; каждый `for await` открывает
своё соединение.

Проверяют:

- [Unit: Http.sse.events](../../tests/Unit/Http/Http.sse.events.test.ts)
- [Unit: EventStream](../../tests/Unit/Request/EventStream/)
- урок [80.sse.read](../../examples/80.sse.read/ru.md)

## HTTP-STR-02

`MUST` · `сделано`

Поток может быть GET или POST с телом и любыми заголовками, чего не умеет `EventSource`.

Проверяют:

- [Integration: Http.sse.post](../../tests/Integration/Http/Http.sse.post.test.ts)
- урок [82.sse.post](../../examples/82.sse.post/ru.md)

## HTTP-STR-03

`MUST` · `сделано`

`.reconnect(n | options)` переподключается после обрыва или сетевой ошибки с `Last-Event-ID`, через 1000 мс или
последнее `retry:`; `n` считает переподключения подряд; конец потока и 204 завершают цикл без переподключения.

Проверяют:

- [Unit: Http.sse.reconnect](../../tests/Unit/Http/Http.sse.reconnect.test.ts)
- [Unit: Http.sse.reconnect.exhausted](../../tests/Unit/Http/Http.sse.reconnect.exhausted.test.ts)
- [Unit: Http.sse.reconnect.end](../../tests/Unit/Http/Http.sse.reconnect.end.test.ts)
- [Integration: Http.sse.reconnect](../../tests/Integration/Http/Http.sse.reconnect.test.ts)
- урок [81.sse.reconnect](../../examples/81.sse.reconnect/ru.md)

## HTTP-STR-04

`MUST` · `сделано`

`data` — строка; `.json<T>()` разбирает её, и данные, которые не являются JSON, завершают поток с `HttpError`.

Проверяют:

- [Unit: Http.sse.json](../../tests/Unit/Http/Http.sse.json.test.ts)
- [Unit: Http.sse.json.invalid](../../tests/Unit/Http/Http.sse.json.invalid.test.ts)

## HTTP-STR-05

`MUST` · `сделано`

Ошибки бросаются из цикла как `HttpError` (статус ошибки, ответ не event stream, упавший хук); отмена и `break`
закрывают соединение и завершают цикл без ошибки.

Проверяют:

- [Unit: Http.sse.error.status](../../tests/Unit/Http/Http.sse.error.status.test.ts)
- [Unit: Http.sse.not-event-stream](../../tests/Unit/Http/Http.sse.not-event-stream.test.ts)
- [Unit: Http.sse.abort](../../tests/Unit/Http/Http.sse.abort.test.ts)
- [Unit: Http.sse.break](../../tests/Unit/Http/Http.sse.break.test.ts)

## HTTP-STR-06

`MUST` · `сделано`

`baseUrl`, `headers` и `hooks` клиента действуют на поток, а `beforeRequest` выполняется для каждого соединения.

Проверяют:

- [Unit: Http.sse.extend](../../tests/Unit/Http/Http.sse.extend.test.ts)
- [Unit: Http.sse.hooks.reconnect](../../tests/Unit/Http/Http.sse.hooks.reconnect.test.ts)

## HTTP-STR-07

`MUST` · `в плане`

NDJSON-ответ читается построчно, пока приходит: `ndjson<T>(url, options?)` возвращает ленивый `AsyncIterable<T>`,
который читают через `for await`, с той же цепочкой, что и у `sse()`, из плагина `@metapraxis/jext-http/ndjson`.

## HTTP-STR-08

`MUST` · `в плане`

`sse()` даёт плагин `@metapraxis/jext-http/sse`.
