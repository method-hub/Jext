# HTTP-FMT-12. `errorAs` chooses the format of an error body

[Русская версия](../../ru/formats/HTTP-FMT-12.md)

`SHOULD` · `done`

`errorAs`, on a client or on a request (`.errorAs(format)` or the option), chooses the decoder of the body of an error
response by name; the request wins over the client, and the type of `error.data` follows the format. The errors of
`http.sse()` and `http.ndjson()` use the `errorAs` of the client. A body the format cannot read gives `error.data: null`
with the status kept. It does not change a 2xx body ([ADR 0034](../../../adr/en/0034-error-body-format.md)).

Proved by:

- [Unit: Http](../../../tests/Unit/Http/): `Http.send.error-as.request`, `Http.send.error-as.client`,
  `Http.send.error-as.request.over-client`, `Http.send.error-as.success`, `Http.send.error-as.undecodable`,
  `Http.send.error-as.empty`
- [Unit: FluentRequest](../../../tests/Unit/Request/FluentRequest/): `FluentRequest.errorAs.options`,
  `FluentRequest.errorAs.immutable`, `FluentRequest.errorAs.types`
- [Feature: Http.error-as.client](../../../tests/Feature/Http/Http.error-as.client.test.ts)
- [Feature: Http.ndjson.stream.error-as](../../../tests/Feature/Http/Http.ndjson.stream.error-as.test.ts)
