# HTTP-REL. Timeouts, retries, abort, dedupe

[Русская версия](../ru/reliability.md)

What keeps a request from hanging, recovers transient failures and avoids duplicate requests.

## HTTP-REL-01

`MUST` · `done`

`.timeout(ms)` limits each attempt; a timeout gives an `HttpError` with status `0` and the message `The request timed
out after N ms`; `0` turns off the timeout of the client.

Proved by:

- [Unit: Http.send.timeout](../../tests/Unit/Http/Http.send.timeout.test.ts)
- [Unit: Http.extend.timeout.off](../../tests/Unit/Http/Http.extend.timeout.off.test.ts)
- [Integration: Http.get.timeout](../../tests/Integration/Http/Http.get.timeout.test.ts)
- lesson [23.error.timeout](../../examples/23.error.timeout/en.md)

## HTTP-REL-02

`MUST` · `done`

`.retry(n | options)` repeats a network error or a 408, 429, 500, 502, 503 or 504 only for GET, HEAD, PUT, DELETE and
OPTIONS, waiting 300 ms doubled each time or as long as `Retry-After` says.

Proved by:

- [Unit: RetryPolicy](../../tests/Unit/Delivery/RetryPolicy/)
- [Integration: Http.get.retry.retry-after](../../tests/Integration/Http/Http.get.retry.retry-after.test.ts)
- lesson [60.retry.server-error](../../examples/60.retry.server-error/en.md)
- lesson [61.retry.retry-after](../../examples/61.retry.retry-after/en.md)

## HTTP-REL-03

`MUST` · `done`

A POST is never repeated unless the caller adds it to `methods`; a timeout and an abort are never repeated.

Proved by:

- [Feature: Bootstrap.retry.post](../../tests/Feature/Bootstrap/Bootstrap.retry.post.test.ts)
- [Unit: Http.send.retry.exhausted](../../tests/Unit/Http/Http.send.retry.exhausted.test.ts)

## HTTP-REL-04

`MUST` · `done`

The signal of the caller cancels the request, its retries and their waits, and the request ends with status `0`.

Proved by:

- [Unit: Http.send.aborted](../../tests/Unit/Http/Http.send.aborted.test.ts)
- [Integration: Http.get.aborted](../../tests/Integration/Http/Http.get.aborted.test.ts)
- lesson [62.abort.signal](../../examples/62.abort.signal/en.md)

## HTTP-REL-05

`MUST` · `done`

With `dedupe`, identical GET and HEAD requests in flight share one network request; each caller gets its own copy of the
response, and the shared request is aborted only when every caller stopped waiting. It is not a cache.

Proved by:

- [Unit: Http.get.dedupe](../../tests/Unit/Http/Http.get.dedupe.test.ts)
- [Unit: Http.get.dedupe.aborted](../../tests/Unit/Http/Http.get.dedupe.aborted.test.ts)
- [Unit: Inflight](../../tests/Unit/Delivery/Inflight/)
- lesson [63.dedupe.parallel](../../examples/63.dedupe.parallel/en.md)

## HTTP-REL-06

`SHOULD` · `planned`

`dedupe` comes from the plugin `@metapraxis/jext-http/dedupe`.
