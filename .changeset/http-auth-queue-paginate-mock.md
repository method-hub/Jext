---
'@metapraxis/jext-http': minor
---

Four new plugins: `auth` signs every request with a token and renews it once after a 401 (one renewal for parallel 401s), `queue` limits the requests in flight and their rate, `paginate` adds `.paginate()` to walk the pages of a request by the `Link` header or a cursor, and `mock(routes)` answers requests from routes instead of the network for tests.
