# HTTP-REL-05. Dedupe

[Русская версия](../../ru/reliability/HTTP-REL-05.md)

`MUST` · `done`

With `dedupe`, identical GET and HEAD requests in flight share one network request; each caller gets its own copy of the
response, and the shared request is aborted only when every caller stopped waiting. It is not a cache.

Proved by:

- [Unit: Http.get.dedupe](../../../tests/Unit/Http/Http.get.dedupe.test.ts)
- [Unit: Http.get.dedupe.aborted](../../../tests/Unit/Http/Http.get.dedupe.aborted.test.ts)
- [Unit: Inflight](../../../tests/Unit/Delivery/Inflight/)
- lesson [63.dedupe.parallel](../../../examples/63.dedupe.parallel/en.md)
