# HTTP-CLI-11. Ответы из маршрутов вместо сети

[English version](../../en/client/HTTP-CLI-11.md)

`SHOULD` · `сделано`

`mock(routes)` из `@metapraxis/jext-http/mock` делает плагин, который отвечает на запросы клиента из маршрутов
(`'GET /users/:id'`, `'/users'`, маршрут с origin) вместо сети, а `baseUrl`, заголовки, хуки и декодеры работают как
без него. `Response` возвращается как есть, любое другое значение как JSON. Запрос, которому не подошёл ни один
маршрут, завершается ошибкой, которая его называет, и никуда не отправляется
([ADR 0027](../../../adr/ru/0027-auth-queue-paginate-mock-plugins.md)).

Проверяют:

- [Unit: Mocker.fetch](../../../tests/Unit/Transport/Mocker/)
- [Unit: Kit.fetch.mock](../../../tests/Unit/Root/Kit/Kit.fetch.mock.test.ts), [Kit.fetch.client](../../../tests/Unit/Root/Kit/Kit.fetch.client.test.ts),
  [Kit.transport.mock](../../../tests/Unit/Root/Kit/Kit.transport.mock.test.ts)
- [Feature: Http.mock](../../../tests/Feature/Http/Http.mock.test.ts), [Http.mock.status](../../../tests/Feature/Http/Http.mock.status.test.ts),
  [Http.mock.missing](../../../tests/Feature/Http/Http.mock.missing.test.ts), [Http.mock.fetch](../../../tests/Feature/Http/Http.mock.fetch.test.ts)
- [Unit: Http.extend.use.types.mock](../../../tests/Unit/Http/Http.extend.use.types.mock.test.ts)
