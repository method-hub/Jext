# HTTP-STR-07. Поток NDJSON

[English version](../../en/streams/HTTP-STR-07.md)

`MUST` · `сделано`

NDJSON-ответ читается построчно, пока приходит: `http.ndjson<T>(url, options?)` из плагина
`@metapraxis/jext-http/ndjson` возвращает ленивый `AsyncIterable<T>`, который читают через `for await`, по одному
разобранному значению на строку. Его цепочка — цепочка `sse()` без `reconnect()` и `json()`: `method`, `headers`,
`query`, `body`, `signal`. Статус ошибки, строка не в JSON и обрыв соединения бросают `HttpError` из цикла; `break` и
сигнал закрывают соединение без ошибки ([ADR 0014](../../../adr/ru/0014-ndjson-stream.md)).

Проверяют:

- [Feature: Http.ndjson.stream](../../../tests/Feature/Http/) (`Http.ndjson.stream.*`, `Http.core.ndjson`)
- [Unit: NdjsonParser.values](../../../tests/Unit/Parsers/NdjsonParser/)
- [Unit: NdjsonStream](../../../tests/Unit/Request/NdjsonStream/)
- [Unit: Feed](../../../tests/Unit/Delivery/Feed/)
- [Unit: Http.ndjson.types](../../../tests/Unit/Http/Http.ndjson.types.test.ts)
- урок [83.ndjson.stream](../../../examples/83.ndjson.stream/ru.md)
