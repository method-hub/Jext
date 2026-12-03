---
'@metapraxis/jext-http': minor
---

The cache plugin (`@metapraxis/jext-http/cache`) keeps GET responses in memory: `cache: { ttl, stale, limit }` on a client or a request answers from memory while a response is fresh, returns a stale one at once while a request refreshes it, revalidates with `ETag` and `Last-Modified` so a `304` returns the stored body, and drops the responses of a path after a POST, PUT, PATCH or DELETE to it succeeds. The options of a request now go over those of the client in one spread, so an explicit `undefined` turns off the value of the client.
