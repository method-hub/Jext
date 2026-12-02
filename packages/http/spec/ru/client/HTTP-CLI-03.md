# HTTP-CLI-03. Заголовки клиента

[English version](../../en/client/HTTP-CLI-03.md)

`MUST` · `сделано`

Заголовки клиента сливаются, повторно заданный заголовок побеждает, а заголовки запроса стоят выше заголовков клиента.

Проверяют:

- [Unit: Http.extend.headers](../../../tests/Unit/Http/Http.extend.headers.test.ts)
- урок [51.client.auth](../../../examples/51.client.auth/ru.md)
