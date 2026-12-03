---
'@metapraxis/jext-http': patch
---

A request ended by the caller's `AbortSignal.timeout()` now reports `The request timed out` instead of `The request timed out after 0 ms` (or the timeout of an attempt that did not fire).
