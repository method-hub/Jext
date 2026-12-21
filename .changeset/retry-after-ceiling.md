---
'@metapraxis/jext-http': minor
---

retry: a `Retry-After` longer than 60 seconds is no longer waited for; the 503 or 429 is the result at once (ADR 0032).
