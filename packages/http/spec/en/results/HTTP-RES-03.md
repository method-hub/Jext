# HTTP-RES-03. No response gives status 0

[Русская версия](../../ru/results/HTTP-RES-03.md)

`MUST` · `done`

A request without a response (network, CORS, abort, timeout) gives an `HttpError` with `status` `0`, `response` `null`
and the reason in `cause`.

Proved by:

- [Unit: Http.send.network-error](../../../tests/Unit/Http/Http.send.network-error.test.ts)
- [Integration: Http.send.server-unreachable](../../../tests/Integration/Http/Http.send.server-unreachable.test.ts)
- lesson [22.error.network](../../../examples/22.error.network/en.md)
