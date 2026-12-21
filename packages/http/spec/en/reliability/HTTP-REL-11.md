# HTTP-REL-11. An abort works on every path

[Русская версия](../../ru/reliability/HTTP-REL-11.md)

`MUST` · `done`

The signal of the caller ends the request alike on every path. A signal that has already aborted fails the request
even when a fresh response is stored. A caller of a shared request (dedupe) that aborts after the headers, while the
body is still coming, gets an `HttpError` with an `AbortError` in `cause`, as without dedupe; when it was the last one
reading, the shared download is aborted. The signal of a `Request` object given to `send()` still cancels it when the
client has a timeout.

Proved by:

- [Unit: Store.share.aborted](../../../tests/Unit/Delivery/Store/Store.share.aborted.test.ts)
- [Unit: Inflight.send.abort.after-headers](../../../tests/Unit/Delivery/Inflight/),
  [Inflight.send.release](../../../tests/Unit/Delivery/Inflight/Inflight.send.release.test.ts)
- [Unit: Delivery.send.timeout.signal.request](../../../tests/Unit/Delivery/Delivery/Delivery.send.timeout.signal.request.test.ts)
- [Feature: Http.cache.aborted](../../../tests/Feature/Http/Http.cache.aborted.test.ts),
  [Http.dedupe.abort.after-headers](../../../tests/Feature/Http/Http.dedupe.abort.after-headers.test.ts),
  [Http.timeout.signal.request](../../../tests/Feature/Http/Http.timeout.signal.request.test.ts)
