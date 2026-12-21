# HTTP-REL-01. Timeout per attempt

[Русская версия](../../ru/reliability/HTTP-REL-01.md)

`MUST` · `done`

`.timeout(ms)` limits each attempt; a timeout gives an `HttpError` with status `0` and the message `The request timed
out after N ms`; `0` turns off the timeout of the client. A signal of the caller that times out
(`AbortSignal.timeout()`) gives the message `The request timed out`, without the number of the attempt's timeout. The
attempt ends on time even when a `fetch` of the app ignores the signal and never settles. The timeout goes on while the
body is read; there it gives the same message, but keeps the status and the response
([ADR 0023](../../../adr/en/0023-timeouts-retries-requests.md)).

Proved by:

- [Unit: Http.send.timeout](../../../tests/Unit/Http/Http.send.timeout.test.ts)
- [Unit: Http.extend.timeout.off](../../../tests/Unit/Http/Http.extend.timeout.off.test.ts)
- [Integration: Http.get.timeout](../../../tests/Integration/Http/Http.get.timeout.test.ts)
- [Feature: Http.timeout.signal](../../../tests/Feature/Http/Http.timeout.signal.test.ts)
- [Feature: Http.timeout.signal.first](../../../tests/Feature/Http/Http.timeout.signal.first.test.ts)
- [Feature: Http.timeout.body](../../../tests/Feature/Http/Http.timeout.body.test.ts)
- [Feature: Http.timeout.fetch.ignores-signal](../../../tests/Feature/Http/Http.timeout.fetch.ignores-signal.test.ts)
- [Unit: Delivery.send.timeout.ignored](../../../tests/Unit/Delivery/Delivery/Delivery.send.timeout.ignored.test.ts)
- lesson [23.error.timeout](../../../examples/23.error.timeout/en.md)
