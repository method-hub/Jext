# HTTP-REL-15. A limit of requests in flight and of their rate

[Русская версия](../../ru/reliability/HTTP-REL-15.md)

`SHOULD` · `done`

With the plugin `@metapraxis/jext-http/queue`, `queue: { limit, rate }` keeps no more than `limit` requests of a
client waiting for their response and starts no more than `rate.count` in `rate.per` ms, repeated attempts of the retry plugin included; the others
start in the order they came. A response from the cache or shared by dedupe takes no place, and a waiting request leaves the queue
when its signal aborts ([ADR 0027](../../../adr/en/0027-auth-queue-paginate-mock-plugins.md)).

Proved by:

- [Unit: Queue.share](../../../tests/Unit/Delivery/Queue/), [Queue.clear.next](../../../tests/Unit/Delivery/Queue/Queue.clear.next.test.ts)
- [Feature: Http.queue](../../../tests/Feature/Http/Http.queue.test.ts),
  [Http.queue.rate.retry](../../../tests/Feature/Http/Http.queue.rate.retry.test.ts), [Http.queue.missing](../../../tests/Feature/Http/Http.queue.missing.test.ts)
- [Unit: Http.extend.use.types.queue](../../../tests/Unit/Http/Http.extend.use.types.queue.test.ts)
