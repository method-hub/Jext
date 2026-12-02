# HTTP-STR-04. Данные события и `.json()`

[English version](../../en/streams/HTTP-STR-04.md)

`MUST` · `сделано`

`data` — строка; `.json<T>()` разбирает её, и данные, которые не являются JSON, завершают поток с `HttpError`.

Проверяют:

- [Unit: Http.sse.json](../../../tests/Unit/Http/Http.sse.json.test.ts)
- [Unit: Http.sse.json.invalid](../../../tests/Unit/Http/Http.sse.json.invalid.test.ts)
