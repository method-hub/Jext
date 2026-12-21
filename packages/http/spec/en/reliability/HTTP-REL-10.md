# HTTP-REL-10. Clearing the cache on sign-in and sign-out

[Русская версия](../../ru/reliability/HTTP-REL-10.md)

`SHOULD` · `done`

A client with the cache plugin has `clearCache()`. After it, no stored response is returned and a request does not join a
request sent before it, with or without the dedupe plugin; a request sent before it still answers its caller, but its
response is not stored. A client without the plugin has no such method in its type.

Proved by:

- [Unit: Store.clear](../../../tests/Unit/Delivery/Store/Store.clear.test.ts),
  [Store.clear.in-flight](../../../tests/Unit/Delivery/Store/Store.clear.in-flight.test.ts),
  [Store.clear.next](../../../tests/Unit/Delivery/Store/Store.clear.next.test.ts)
- [Unit: Inflight.clear](../../../tests/Unit/Delivery/Inflight/Inflight.clear.test.ts),
  [Inflight.clear.next](../../../tests/Unit/Delivery/Inflight/Inflight.clear.next.test.ts)
- [Unit: Http.extend.use.types.clear-cache](../../../tests/Unit/Http/Http.extend.use.types.clear-cache.test.ts)
- [Feature: Http.cache.clear](../../../tests/Feature/Http/Http.cache.clear.test.ts)
