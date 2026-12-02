# HTTP-CLI-05. Hooks

[Русская версия](../../ru/client/HTTP-CLI-05.md)

`MUST` · `done`

`hooks.beforeRequest` and `hooks.afterResponse` run in order around every request, once per request and not per retry;
`extend()` adds new hooks after the old ones; a hook that throws ends the request with an `HttpError`.

Proved by:

- [Unit: Http.extend.hooks.order](../../../tests/Unit/Http/Http.extend.hooks.order.test.ts)
- [Unit: Http.send.hooks.retry](../../../tests/Unit/Http/Http.send.hooks.retry.test.ts)
- [Unit: Http.send.hooks.before-request.throws](../../../tests/Unit/Http/Http.send.hooks.before-request.throws.test.ts)
- lesson [52.client.hooks.refresh-token](../../../examples/52.client.hooks.refresh-token/en.md)
