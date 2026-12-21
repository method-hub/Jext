# HTTP-REL-05. Dedupe

[Русская версия](../../ru/reliability/HTTP-REL-05.md)

`MUST` · `done`

With `dedupe`, identical GET and HEAD requests in flight, with the same `timeout` and `retry` too, share one network
request; each caller gets its own copy of the
response, and the shared request is aborted only when every caller stopped waiting. It is not a cache.

Proved by:

- [Unit: Http.get.dedupe](../../../tests/Unit/Http/Http.get.dedupe.test.ts)
- [Unit: Http.get.dedupe.aborted](../../../tests/Unit/Http/Http.get.dedupe.aborted.test.ts)
- [Unit: Inflight](../../../tests/Unit/Delivery/Inflight/)
- [Feature: Http.dedupe.timeout](../../../tests/Feature/Http/Http.dedupe.timeout.test.ts)
- lesson [63.dedupe.parallel](../../../examples/63.dedupe.parallel/en.md)
