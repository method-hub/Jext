---
'@metapraxis/jext-http': patch
---

xml: a malformed XML body now gives an `HttpError` with the status of the response instead of a partly parsed object (#97).
