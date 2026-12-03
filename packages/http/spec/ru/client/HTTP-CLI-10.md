# HTTP-CLI-10. Токен обновляется один раз после 401

[English version](../../en/client/HTTP-CLI-10.md)

`SHOULD` · `сделано`

С плагином `@metapraxis/jext-http/auth` опция `auth: { token, refresh, scheme }` подписывает каждый запрос заголовком
`Authorization: <scheme> <token>`, спрашивая `token()` перед каждым запросом. На 401 `refresh()` вызывается один раз на
все запросы, получившие 401 одновременно, и каждый из них отправляется ещё раз с новым токеном. Неудачный `refresh()`
даёт ошибку со статусом 401 и причиной; запрос со своим `Authorization` или с потоковым телом отправляется один раз
([ADR 0027](../../../adr/ru/0027-auth-queue-paginate-mock-plugins.md)).

Проверяют:

- [Unit: Authorizer.send](../../../tests/Unit/Delivery/Authorizer/)
- [Unit: Kit.part.plugin](../../../tests/Unit/Root/Kit/Kit.part.plugin.test.ts), [Kit.part.missing](../../../tests/Unit/Root/Kit/Kit.part.missing.test.ts)
- [Feature: Http.auth](../../../tests/Feature/Http/Http.auth.test.ts), [Http.auth.refresh.once](../../../tests/Feature/Http/Http.auth.refresh.once.test.ts),
  [Http.auth.refresh.failed](../../../tests/Feature/Http/Http.auth.refresh.failed.test.ts), [Http.auth.hooks](../../../tests/Feature/Http/Http.auth.hooks.test.ts),
  [Http.auth.missing](../../../tests/Feature/Http/Http.auth.missing.test.ts)
- [Unit: Http.extend.use.types.auth](../../../tests/Unit/Http/Http.extend.use.types.auth.test.ts)
- урок [54.client.auth.refresh-token](../../../examples/54.client.auth.refresh-token/ru.md)
