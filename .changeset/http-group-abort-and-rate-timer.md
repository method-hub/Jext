---
'@metapraxis/jext-http': patch
---

A grouped request cancelled while it waited for `rate` now ends with the error `send()` gives ("The request got no response" or "The request timed out"), and a queue with `rate` keeps one timer instead of one per waiting request.
