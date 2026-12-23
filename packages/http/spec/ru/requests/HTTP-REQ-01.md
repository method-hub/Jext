# HTTP-REQ-01. Методы-помощники и типы запросов

[English version](../../en/requests/HTTP-REQ-01.md)

`MUST` · `сделано`

`http.get/head(url, options?)` возвращают `HttpRequest`, `http.post/put/patch/delete(url, options?)` — `BodyRequest`.
`body()` есть только у `BodyRequest`: `http.get(url).body()` не компилируется.

Проверяют:

- [Unit: Http.get.body.forbidden](../../../tests/Unit/Http/Http.get.body.forbidden.test.ts)
- [Unit: Http.request.method](../../../tests/Unit/Http/Http.request.method.test.ts)
- [Unit: Http.delete.options](../../../tests/Unit/Http/Http.delete.options.test.ts)
- [Unit: Http.delete.body.types](../../../tests/Unit/Http/Http.delete.body.types.test.ts)
- [Integration: Http.delete.json](../../../tests/Integration/Http/Http.delete.json.test.ts)
- урок [01.get.json](../../../examples/01.get.json/ru.md)
- урок [10.post.json](../../../examples/10.post.json/ru.md)
