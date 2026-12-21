---
'@metapraxis/jext-http': patch
---

A `ReadableStream` body is sent with `duplex: 'half'`, so `.body(stream)` works in Node and Chromium, and such a request is not repeated; a request the caller aborted is not repeated whatever the reason of the abort; a negative `Retry-After` falls back to the delay; the body of a response an `afterResponse` hook replaced is cancelled.
