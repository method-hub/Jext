---
'@metapraxis/jext-http': minor
---

Dedupe and the cache never share a response between requests with other `credentials`, `mode`, `cache` or `redirect`; a client with the cache plugin gets `clearCache()` for sign-in and sign-out; an aborted signal fails a cache hit; a caller of a shared request can abort while the body is coming; the signal of a `Request` object works with a client timeout.
