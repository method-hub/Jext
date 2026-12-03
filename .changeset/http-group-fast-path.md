---
'@metapraxis/jext-http': patch
---

`api.all()` and the other groups start a request at once when the queue has a free place, and skip the queue entirely without `limit` and `rate`.
