# HTTP-CLI-10. A token renewed once after a 401

[Русская версия](../../ru/client/HTTP-CLI-10.md)

`SHOULD` · `done`

With the plugin `@metapraxis/jext-http/auth`, `auth: { token, refresh, scheme }` signs every request with
`Authorization: <scheme> <token>`, asking `token()` before each request. On a 401, `refresh()` is called once for every
request that got the 401 at the same time, and each of them is sent once more with the new token. A failed `refresh()`
gives an error with status 401 and the cause; a request with its own `Authorization` or a streamed body is sent once
([ADR 0027](../../../adr/en/0027-auth-queue-paginate-mock-plugins.md)).

Proved by:

- [Unit: Authorizer.send](../../../tests/Unit/Delivery/Authorizer/)
- [Unit: Kit.part.plugin](../../../tests/Unit/Root/Kit/Kit.part.plugin.test.ts), [Kit.part.missing](../../../tests/Unit/Root/Kit/Kit.part.missing.test.ts)
- [Feature: Http.auth](../../../tests/Feature/Http/Http.auth.test.ts), [Http.auth.refresh.once](../../../tests/Feature/Http/Http.auth.refresh.once.test.ts),
  [Http.auth.refresh.failed](../../../tests/Feature/Http/Http.auth.refresh.failed.test.ts), [Http.auth.hooks](../../../tests/Feature/Http/Http.auth.hooks.test.ts),
  [Http.auth.missing](../../../tests/Feature/Http/Http.auth.missing.test.ts)
- [Unit: Http.extend.use.types.auth](../../../tests/Unit/Http/Http.extend.use.types.auth.test.ts)
- lesson [54.client.auth.refresh-token](../../../examples/54.client.auth.refresh-token/en.md)
