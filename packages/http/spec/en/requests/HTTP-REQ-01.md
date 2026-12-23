# HTTP-REQ-01. Method helpers and request types

[Русская версия](../../ru/requests/HTTP-REQ-01.md)

`MUST` · `done`

`http.get/head(url, options?)` return an `HttpRequest`, `http.post/put/patch/delete(url, options?)` a `BodyRequest`.
Only a `BodyRequest` has `body()`: `http.get(url).body()` does not compile.

Proved by:

- [Unit: Http.get.body.forbidden](../../../tests/Unit/Http/Http.get.body.forbidden.test.ts)
- [Unit: Http.request.method](../../../tests/Unit/Http/Http.request.method.test.ts)
- [Unit: Http.delete.options](../../../tests/Unit/Http/Http.delete.options.test.ts)
- [Unit: Http.delete.body.types](../../../tests/Unit/Http/Http.delete.body.types.test.ts)
- [Integration: Http.delete.json](../../../tests/Integration/Http/Http.delete.json.test.ts)
- lesson [01.get.json](../../../examples/01.get.json/en.md)
- lesson [10.post.json](../../../examples/10.post.json/en.md)
