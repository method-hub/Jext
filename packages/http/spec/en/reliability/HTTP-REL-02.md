# HTTP-REL-02. Retries

[Русская версия](../../ru/reliability/HTTP-REL-02.md)

`MUST` · `done`

`.retry(n | options)` repeats a network error or a 408, 429, 500, 502, 503 or 504 only for GET, HEAD, PUT, DELETE and
OPTIONS, waiting 300 ms doubled each time or as long as `Retry-After` says.

Proved by:

- [Unit: RetryPolicy](../../../tests/Unit/Delivery/RetryPolicy/)
- [Integration: Http.get.retry.retry-after](../../../tests/Integration/Http/Http.get.retry.retry-after.test.ts)
- lesson [60.retry.server-error](../../../examples/60.retry.server-error/en.md)
- lesson [61.retry.retry-after](../../../examples/61.retry.retry-after/en.md)
