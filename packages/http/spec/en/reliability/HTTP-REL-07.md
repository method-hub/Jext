# HTTP-REL-07. Cache of GET responses

[Русская версия](../../ru/reliability/HTTP-REL-07.md)

`SHOULD` · `done`

The cache plugin `@metapraxis/jext-http/cache` adds the option `cache: { ttl, stale, limit } | false` to a client and a
request. A GET with a string URL is answered from memory while the stored response is younger than `ttl`, at once
while it is younger than `ttl + stale` with a refresh in the background, and otherwise after a request with
`If-None-Match` and `If-Modified-Since` of the stored response, where a `304` returns the stored body. Only a `200`
without `Cache-Control: no-store` is stored, at most `limit` responses; a `200` with it deletes the stored
response ([ADR 0022](../../../adr/en/0022-cache-consistency.md)). Identical refreshes send one request. Without
the plugin the option gives an `HttpError` naming it.

Proved by:

- [Unit: Store.share](../../../tests/Unit/Delivery/Store/)
- [Unit: Store.share.no-store](../../../tests/Unit/Delivery/Store/Store.share.no-store.test.ts)
- [Unit: Kit.share.chain](../../../tests/Unit/Root/Kit/Kit.share.chain.test.ts)
- [Feature: Http.cache](../../../tests/Feature/Http/Http.cache.test.ts),
  [Http.cache.etag](../../../tests/Feature/Http/Http.cache.etag.test.ts),
  [Http.cache.stale](../../../tests/Feature/Http/Http.cache.stale.test.ts),
  [Http.cache.off](../../../tests/Feature/Http/Http.cache.off.test.ts),
  [Http.cache.dedupe](../../../tests/Feature/Http/Http.cache.dedupe.test.ts),
  [Http.core.cache](../../../tests/Feature/Http/Http.core.cache.test.ts),
  [Http.cache.no-store](../../../tests/Feature/Http/Http.cache.no-store.test.ts)
- lesson [64.cache.ttl](../../../examples/64.cache.ttl/en.md)
