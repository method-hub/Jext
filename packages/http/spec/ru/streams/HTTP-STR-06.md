# HTTP-STR-06. Настройки клиента действуют на поток

[English version](../../en/streams/HTTP-STR-06.md)

`MUST` · `сделано`

`baseUrl`, `headers` и `hooks` клиента действуют на поток, а `beforeRequest` выполняется для каждого соединения.

Проверяют:

- [Unit: Http.sse.extend](../../../tests/Unit/Http/Http.sse.extend.test.ts)
- [Unit: Http.sse.hooks.reconnect](../../../tests/Unit/Http/Http.sse.hooks.reconnect.test.ts)
