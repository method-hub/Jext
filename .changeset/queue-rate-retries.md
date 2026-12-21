---
'@metapraxis/jext-http': patch
---

queue: a retry of the retry plugin now waits for `rate` like a new request, so retries no longer send more requests than the rate allows (#94).
