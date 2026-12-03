# HTTP-CLI-11. Answers from routes instead of the network

[Русская версия](../../ru/client/HTTP-CLI-11.md)

`SHOULD` · `done`

`mock(routes)` from `@metapraxis/jext-http/mock` makes a plugin that answers the requests of a client from routes
(`'GET /users/:id'`, `'/users'`, a route with an origin) instead of the network, while `baseUrl`, headers, hooks and
decoders work as without it. A `Response` is returned as it is, any other value as JSON. A request no route matches
fails with an error that names it and is never sent
([ADR 0027](../../../adr/en/0027-auth-queue-paginate-mock-plugins.md)).

Proved by:

- [Unit: Mocker.fetch](../../../tests/Unit/Transport/Mocker/)
- [Unit: Kit.fetch.mock](../../../tests/Unit/Root/Kit/Kit.fetch.mock.test.ts), [Kit.fetch.client](../../../tests/Unit/Root/Kit/Kit.fetch.client.test.ts),
  [Kit.transport.mock](../../../tests/Unit/Root/Kit/Kit.transport.mock.test.ts)
- [Feature: Http.mock](../../../tests/Feature/Http/Http.mock.test.ts), [Http.mock.status](../../../tests/Feature/Http/Http.mock.status.test.ts),
  [Http.mock.missing](../../../tests/Feature/Http/Http.mock.missing.test.ts), [Http.mock.fetch](../../../tests/Feature/Http/Http.mock.fetch.test.ts)
- [Unit: Http.extend.use.types.mock](../../../tests/Unit/Http/Http.extend.use.types.mock.test.ts)
