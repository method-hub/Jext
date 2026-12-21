# HTTP-CLI-02. `baseUrl`

[Русская версия](../../ru/client/HTTP-CLI-02.md)

`MUST` · `done`

`baseUrl` is prefixed to a relative string URL with exactly one slash; an absolute URL and a `Request` are used as they
are.

Proved by:

- [Unit: Http.extend.base-url](../../../tests/Unit/Http/Http.extend.base-url.test.ts)
- [Unit: Http.extend.base-url.absolute](../../../tests/Unit/Http/Http.extend.base-url.absolute.test.ts)
- [Unit: BaseUrl](../../../tests/Unit/Request/BaseUrl/)
- lesson [50.client.base-url](../../../examples/50.client.base-url/en.md)
