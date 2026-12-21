# HTTP-REQ-04. Chain methods and options build the same request

[Русская версия](../../ru/requests/HTTP-REQ-04.md)

`MUST` · `done`

Every chain method has an option of the same name, and both forms build the same request.

Proved by:

- [Unit: Http.get.options](../../../tests/Unit/Http/Http.get.options.test.ts)
- [Unit: Http.post.options](../../../tests/Unit/Http/Http.post.options.test.ts)
- [Unit: FluentRequest.options](../../../tests/Unit/Request/FluentRequest/FluentRequest.options.test.ts)
