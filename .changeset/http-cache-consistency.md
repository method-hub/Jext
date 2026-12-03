---
'@metapraxis/jext-http': patch
---

The cache drops stored responses after a change sent as a `Request` object or with a progress listener, never stores a GET that answers after a change, deletes an entry when a `200` comes with `Cache-Control: no-store`, and gives the first caller the real response with its `url` and `redirected`.
