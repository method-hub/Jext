# HTTP-RES-07. `unwrap()` throws on request

[Русская версия](../../ru/results/HTTP-RES-07.md)

`SHOULD` · `done`

`.unwrap()` of a request resolves with the data alone and rejects with the `HttpError` the result would hold. It sends
the request once, like `await`; awaiting the request itself still never rejects (HTTP-RES-01).

Proved by:

- [Unit: FluentRequest.unwrap.data](../../../tests/Unit/Request/FluentRequest/FluentRequest.unwrap.data.test.ts)
- [Unit: FluentRequest.unwrap.error](../../../tests/Unit/Request/FluentRequest/FluentRequest.unwrap.error.test.ts)
- [Unit: FluentRequest.unwrap.once](../../../tests/Unit/Request/FluentRequest/FluentRequest.unwrap.once.test.ts)
- [Feature: Http.unwrap](../../../tests/Feature/Http/Http.unwrap.test.ts)
- [Feature: Http.unwrap.error](../../../tests/Feature/Http/Http.unwrap.error.test.ts)
