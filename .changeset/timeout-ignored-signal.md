---
'@metapraxis/jext-http': patch
---

A timeout now ends the attempt on time even when a custom `fetch` ignores the abort signal and never settles.
