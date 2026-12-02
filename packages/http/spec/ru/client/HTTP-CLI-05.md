# HTTP-CLI-05. Хуки

[English version](../../en/client/HTTP-CLI-05.md)

`MUST` · `сделано`

`hooks.beforeRequest` и `hooks.afterResponse` выполняются по порядку вокруг каждого запроса, один раз на запрос, а не на
повтор; `extend()` добавляет новые хуки после старых; хук, который бросает исключение, завершает запрос с `HttpError`.

Проверяют:

- [Unit: Http.extend.hooks.order](../../../tests/Unit/Http/Http.extend.hooks.order.test.ts)
- [Unit: Http.send.hooks.retry](../../../tests/Unit/Http/Http.send.hooks.retry.test.ts)
- [Unit: Http.send.hooks.before-request.throws](../../../tests/Unit/Http/Http.send.hooks.before-request.throws.test.ts)
- урок [52.client.hooks.refresh-token](../../../examples/52.client.hooks.refresh-token/ru.md)
