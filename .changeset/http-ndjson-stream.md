---
'@metapraxis/jext-http': minor
---

The ndjson plugin adds `http.ndjson<T>(url)`: read NDJSON line by line while it arrives with `for await`, with `method`, `headers`, `query`, `body` and `signal` like `http.sse()`.
