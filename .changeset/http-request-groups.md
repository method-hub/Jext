---
'@metapraxis/jext-http': minor
---

The queue plugin adds `api.all()`, `api.allSettled()`, `api.any()` and `api.race()`: a group of requests, as an array or an object, with its own `limit`, `rate`, `signal`, `timeout` and `onProgress`; the rest are cancelled once the group has its result. A second `.signal()` on a request now adds to the first instead of replacing it.
