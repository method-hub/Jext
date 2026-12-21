# HTTP-CLI-02. `baseUrl`

[English version](../../en/client/HTTP-CLI-02.md)

`MUST` · `сделано`

`baseUrl` добавляется перед относительным строковым URL ровно с одним слешем; абсолютный URL и `Request` используются
как есть.

Проверяют:

- [Unit: Http.extend.base-url](../../../tests/Unit/Http/Http.extend.base-url.test.ts)
- [Unit: Http.extend.base-url.absolute](../../../tests/Unit/Http/Http.extend.base-url.absolute.test.ts)
- [Unit: BaseUrl](../../../tests/Unit/Request/BaseUrl/)
- урок [50.client.base-url](../../../examples/50.client.base-url/ru.md)
