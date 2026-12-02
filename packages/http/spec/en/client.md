# HTTP-CLI. Clients

[Русская версия](../ru/client.md)

Settings shared by every request of a client made with `http.extend()`.

## HTTP-CLI-01

`MUST` · `done`

`extend(options)` returns a new client and leaves the client it was called on as it was; there are no global defaults.

Proved by:

- [Unit: Http.extend.immutable](../../tests/Unit/Http/Http.extend.immutable.test.ts)
- lesson [53.client.extend.nested](../../examples/53.client.extend.nested/en.md)

## HTTP-CLI-02

`MUST` · `done`

`baseUrl` is prefixed to a relative string URL with exactly one slash; an absolute URL and a `Request` are used as they
are.

Proved by:

- [Unit: Http.extend.base-url](../../tests/Unit/Http/Http.extend.base-url.test.ts)
- [Unit: Http.extend.base-url.absolute](../../tests/Unit/Http/Http.extend.base-url.absolute.test.ts)
- [Unit: BaseUrl](../../tests/Unit/Request/BaseUrl/)
- lesson [50.client.base-url](../../examples/50.client.base-url/en.md)

## HTTP-CLI-03

`MUST` · `done`

Client headers are merged, a header set again wins, and the headers of a request go above the headers of its client.

Proved by:

- [Unit: Http.extend.headers](../../tests/Unit/Http/Http.extend.headers.test.ts)
- lesson [51.client.auth](../../examples/51.client.auth/en.md)

## HTTP-CLI-04

`MUST` · `done`

Extending an extended client keeps its settings; `baseUrl`, `timeout`, `retry` and `dedupe` given again replace the
earlier values.

Proved by:

- [Unit: Http.extend.nested](../../tests/Unit/Http/Http.extend.nested.test.ts)
- [Unit: Http.extend.replace](../../tests/Unit/Http/Http.extend.replace.test.ts)

## HTTP-CLI-05

`MUST` · `done`

`hooks.beforeRequest` and `hooks.afterResponse` run in order around every request, once per request and not per retry;
`extend()` adds new hooks after the old ones; a hook that throws ends the request with an `HttpError`.

Proved by:

- [Unit: Http.extend.hooks.order](../../tests/Unit/Http/Http.extend.hooks.order.test.ts)
- [Unit: Http.send.hooks.retry](../../tests/Unit/Http/Http.send.hooks.retry.test.ts)
- [Unit: Http.send.hooks.before-request.throws](../../tests/Unit/Http/Http.send.hooks.before-request.throws.test.ts)
- lesson [52.client.hooks.refresh-token](../../examples/52.client.hooks.refresh-token/en.md)

## HTTP-CLI-06

`MUST` · `planned`

`extend({ use: [plugins] })` adds features to a client, and the types of the client and of its requests follow the
plugins: a method of a plugin that is not used does not compile.
