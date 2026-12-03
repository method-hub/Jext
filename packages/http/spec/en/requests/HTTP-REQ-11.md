# HTTP-REQ-11. A header can be removed

[Русская версия](../../ru/requests/HTTP-REQ-11.md)

`SHOULD` · `done`

A header set to `undefined` in `.headers()`, in the `headers` option of a request or of `extend()` is not sent, even
when the client sets it for every request (`.headers({ Authorization: undefined })`); `extend()` removes it from the
headers of the parent client.

Proved by:

- [Unit: HeaderFields.apply.remove](../../../tests/Unit/Request/HeaderFields/HeaderFields.apply.remove.test.ts)
- [Unit: HeaderFields.record.object](../../../tests/Unit/Request/HeaderFields/HeaderFields.record.object.test.ts)
- [Unit: FluentRequest.headers.remove](../../../tests/Unit/Request/FluentRequest/FluentRequest.headers.remove.test.ts)
- [Feature: Http.headers.remove](../../../tests/Feature/Http/Http.headers.remove.test.ts)
- [Feature: Http.headers.remove.options](../../../tests/Feature/Http/Http.headers.remove.options.test.ts)
- [Feature: Http.extend.headers.remove](../../../tests/Feature/Http/Http.extend.headers.remove.test.ts)
