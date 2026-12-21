---
'@metapraxis/jext-http': patch
---

Dedupe joins only requests with the same `timeout` and `retry`: a request with a shorter timeout or other retries is sent on its own instead of taking the settings of the first caller.
