# HTTP-RES. Results and errors

[Русская версия](../ru/results.md)

What a request resolves with. Nothing is thrown: every outcome is a value.

## HTTP-RES-01

`MUST` · `done`

Every request and `send()` resolve with `{ data, error }` and never reject.

Proved by:

- [Unit: Http.send.result](../../tests/Unit/Http/Http.send.result.test.ts)
- [Unit: Http.get.result](../../tests/Unit/Http/Http.get.result.test.ts)

## HTTP-RES-02

`MUST` · `done`

A response with a status outside 2xx gives an `HttpError` with `status`, the message `"<status> <statusText>"`,
`response` and the error body decoded by the same rules in `data` (`null` when it cannot be decoded), typed by the
second generic.

Proved by:

- [Unit: Http.send.error.status](../../tests/Unit/Http/Http.send.error.status.test.ts)
- [Unit: Http.send.error.body](../../tests/Unit/Http/Http.send.error.body.test.ts)
- [Unit: Http.send.error.body.undecodable](../../tests/Unit/Http/Http.send.error.body.undecodable.test.ts)
- lesson [20.error.not-found](../../examples/20.error.not-found/en.md)
- lesson [21.error.server](../../examples/21.error.server/en.md)

## HTTP-RES-03

`MUST` · `done`

A request without a response (network, CORS, abort, timeout) gives an `HttpError` with `status` `0`, `response` `null`
and the reason in `cause`.

Proved by:

- [Unit: Http.send.network-error](../../tests/Unit/Http/Http.send.network-error.test.ts)
- [Integration: Http.send.server-unreachable](../../tests/Integration/Http/Http.send.server-unreachable.test.ts)
- lesson [22.error.network](../../examples/22.error.network/en.md)

## HTTP-RES-04

`MUST` · `done`

A 2xx body that cannot be read or decoded gives an `HttpError` with the status of the response and the error in `cause`.

Proved by:

- [Unit: Http.send.decode-error](../../tests/Unit/Http/Http.send.decode-error.test.ts)
- [Integration: Http.send.invalid-json](../../tests/Integration/Http/Http.send.invalid-json.test.ts)
- lesson [24.error.invalid-json](../../examples/24.error.invalid-json/en.md)

## HTTP-RES-05

`MUST` · `done`

`HttpError` extends `Error` with the name `HttpError`; `ValidationError` extends `HttpError`.

Proved by:

- [Unit: HttpError](../../tests/Unit/Error/HttpError/)
- [Unit: ValidationError](../../tests/Unit/Error/ValidationError/)
