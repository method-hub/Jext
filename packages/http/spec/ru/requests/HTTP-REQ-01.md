# HTTP-REQ-01. Методы-помощники и типы запросов

[English version](../../en/requests/HTTP-REQ-01.md)

`MUST` · `сделано`

`http.get/head/delete(url, options?)` возвращают `HttpRequest`, `http.post/put/patch(url, options?)` — `BodyRequest`.
`body()` есть только у `BodyRequest`: `http.get(url).body()` не компилируется.

Проверяют:

- [Unit: Http.get.body.forbidden](../../../tests/Unit/Http/Http.get.body.forbidden.test.ts)
- [Unit: Http.request.method](../../../tests/Unit/Http/Http.request.method.test.ts)
- урок [01.get.json](../../../examples/01.get.json/ru.md)
- урок [10.post.json](../../../examples/10.post.json/ru.md)
