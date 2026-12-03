# HTTP-CLI-08. Requests stay on the origin of `baseUrl`

[Русская версия](../../ru/client/HTTP-CLI-08.md)

`SHOULD` · `done`

With the same-origin plugin and `sameOrigin: true`, an absolute URL that leads to another origin than `baseUrl` (or the
page, when the base is relative or absent) gives an `HttpError` with status `0`, and nothing is sent; a `Request` object
given to `send()` is checked too. An absolute URL on the origin of `baseUrl` and every relative URL are sent as usual.
Without the plugin the option has the type `never` and gives an `HttpError` naming the plugin.

Proved by:

- [Unit: SameOrigin](../../../tests/Unit/Request/SameOrigin/)
- [Unit: Kit.guard](../../../tests/Unit/Root/Kit/Kit.guard.plugin.test.ts),
  [Kit.guard.missing](../../../tests/Unit/Root/Kit/Kit.guard.missing.test.ts)
- [Unit: Http.extend.use.types.same-origin](../../../tests/Unit/Http/Http.extend.use.types.same-origin.test.ts)
- [Feature: Http.same-origin](../../../tests/Feature/Http/Http.same-origin.test.ts),
  [Http.same-origin.same](../../../tests/Feature/Http/Http.same-origin.same.test.ts),
  [Http.same-origin.request](../../../tests/Feature/Http/Http.same-origin.request.test.ts),
  [Http.same-origin.missing](../../../tests/Feature/Http/Http.same-origin.missing.test.ts)
