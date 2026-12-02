# HTTP-REQ-01. Method helpers and request types

[Русская версия](../../ru/requests/HTTP-REQ-01.md)

`MUST` · `done`

`http.get/head/delete(url, options?)` return an `HttpRequest`, `http.post/put/patch(url, options?)` a `BodyRequest`.
Only a `BodyRequest` has `body()`: `http.get(url).body()` does not compile.

Proved by:

- [Unit: Http.get.body.forbidden](../../../tests/Unit/Http/Http.get.body.forbidden.test.ts)
- [Unit: Http.request.method](../../../tests/Unit/Http/Http.request.method.test.ts)
- lesson [01.get.json](../../../examples/01.get.json/en.md)
- lesson [10.post.json](../../../examples/10.post.json/en.md)
