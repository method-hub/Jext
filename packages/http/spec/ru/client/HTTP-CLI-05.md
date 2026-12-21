# HTTP-CLI-05. Хуки

[English version](../../en/client/HTTP-CLI-05.md)

`MUST` · `сделано`

`hooks.beforeRequest` и `hooks.afterResponse` (плагин hooks, HTTP-CLI-09) выполняются по порядку вокруг каждого запроса, один раз на запрос, а не на
повтор; `extend()` добавляет новые хуки после старых; хук, который бросает исключение, завершает запрос с `HttpError`. Когда хук `afterResponse` возвращает другой ответ, тело
заменённого отменяется, и его соединение освобождается.

Проверяют:

- [Unit: Http.extend.hooks.order](../../../tests/Unit/Http/Http.extend.hooks.order.test.ts)
- [Unit: Http.send.hooks.retry](../../../tests/Unit/Http/Http.send.hooks.retry.test.ts)
- [Unit: Http.send.hooks.before-request.throws](../../../tests/Unit/Http/Http.send.hooks.before-request.throws.test.ts)
- [Unit: HookRunner.response.replace.cancel](../../../tests/Unit/Delivery/HookRunner/HookRunner.response.replace.cancel.test.ts),
  [HookRunner.response.keep.body](../../../tests/Unit/Delivery/HookRunner/HookRunner.response.keep.body.test.ts)
- урок [52.client.hooks.refresh-token](../../../examples/52.client.hooks.refresh-token/ru.md)
