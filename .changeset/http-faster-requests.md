---
'@metapraxis/jext-http': patch
---

Faster requests: a client without hooks skips them, a request without a timeout and retries goes straight to `fetch`, JSON is detected without waiting a turn of the event loop, and headers are built only when there are any. A request now costs as much as with ofetch, about three times less than with ky and five times less than with axios.
