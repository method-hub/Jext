# HTTP-CLI-05. Hooks

[Русская версия](../../ru/client/HTTP-CLI-05.md)

`MUST` · `done`

`hooks.beforeRequest` and `hooks.afterResponse` (hooks plugin, HTTP-CLI-09) run in order around every request, once per
request and not per retry; `extend()` adds new hooks after the old ones; a hook that throws ends the request with an
`HttpError`. When an `afterResponse` hook returns another response, the body of the replaced one is cancelled, so its
connection is freed.

Proved by:

- [Unit: Http.extend.hooks.order](../../../tests/Unit/Http/Http.extend.hooks.order.test.ts)
- [Unit: Http.send.hooks.retry](../../../tests/Unit/Http/Http.send.hooks.retry.test.ts)
- [Unit: Http.send.hooks.before-request.throws](../../../tests/Unit/Http/Http.send.hooks.before-request.throws.test.ts)
- [Unit: HookRunner.response.replace.cancel](../../../tests/Unit/Delivery/HookRunner/HookRunner.response.replace.cancel.test.ts),
  [HookRunner.response.keep.body](../../../tests/Unit/Delivery/HookRunner/HookRunner.response.keep.body.test.ts)
- lesson [52.client.hooks.refresh-token](../../../examples/52.client.hooks.refresh-token/en.md)
