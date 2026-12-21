# HTTP-RES-02. An error status gives `HttpError`

[Русская версия](../../ru/results/HTTP-RES-02.md)

`MUST` · `done`

A response with a status outside 2xx gives an `HttpError` with `status`, the message `"<status> <statusText>"`,
`response` and the error body decoded by the same rules in `data` (`null` when it cannot be decoded), typed by the
second generic.

Proved by:

- [Unit: Http.send.error.status](../../../tests/Unit/Http/Http.send.error.status.test.ts)
- [Unit: Http.send.error.body](../../../tests/Unit/Http/Http.send.error.body.test.ts)
- [Unit: Http.send.error.body.undecodable](../../../tests/Unit/Http/Http.send.error.body.undecodable.test.ts)
- lesson [20.error.not-found](../../../examples/20.error.not-found/en.md)
- lesson [21.error.server](../../../examples/21.error.server/en.md)
