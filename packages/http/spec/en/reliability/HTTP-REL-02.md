# HTTP-REL-02. Retries

[Русская версия](../../ru/reliability/HTTP-REL-02.md)

`MUST` · `done`

`.retry(n | options)` (retry plugin, HTTP-REL-14) repeats a network error or a 408, 429, 500, 502, 503 or 504 only for
GET, HEAD, PUT, DELETE and OPTIONS, waiting 300 ms doubled each time or as long as `Retry-After` says. A `Retry-After`
longer than 60 seconds is not waited for: the attempt is not repeated and its response is the result at once
([ADR 0032](../../../adr/en/0032-retry-after-ceiling.md)); a backoff longer than a timer holds (about 24.8 days) is not
waited for either. A `Request` object is cloned
for every attempt, so a repeat sends its body again ([ADR 0023](../../../adr/en/0023-timeouts-retries-requests.md)). A
negative `Retry-After` is invalid, and the delay is used. A request whose body is a `ReadableStream` is not repeated:
the stream cannot be read twice, so the first response is the result. A request the caller aborted is not repeated,
whatever the reason of the abort (a string too).

Proved by:

- [Unit: RetryPolicy](../../../tests/Unit/Delivery/RetryPolicy/)
- [Integration: Http.get.retry.retry-after](../../../tests/Integration/Http/Http.get.retry.retry-after.test.ts)
- [Unit: Retrying.send.request-body](../../../tests/Unit/Delivery/Retrying/Retrying.send.request-body.test.ts)
- [Feature: Http.retry.request](../../../tests/Feature/Http/Http.retry.request.test.ts),
  [Http.retry.retry-after.too-long](../../../tests/Feature/Http/Http.retry.retry-after.too-long.test.ts),
  [Http.retry.retry-after.day](../../../tests/Feature/Http/Http.retry.retry-after.day.test.ts),
  [Http.retry.post.stream](../../../tests/Feature/Http/Http.retry.post.stream.test.ts),
  [Http.retry.abort.reason](../../../tests/Feature/Http/Http.retry.abort.reason.test.ts)
- lesson [60.retry.server-error](../../../examples/60.retry.server-error/en.md)
- lesson [61.retry.retry-after](../../../examples/61.retry.retry-after/en.md)
