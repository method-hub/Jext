---
'@metapraxis/jext-http': patch
---

A response whose body turns out to be empty without `Content-Length` (a chunked empty body, as a plain Node server sends for `res.writeHead(401).end()`) and that no decoder accepts now gives `null` instead of an empty `ArrayBuffer`, in `data` and in `error.data`.
