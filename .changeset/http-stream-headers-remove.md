---
'@metapraxis/jext-http': patch
---

`.headers()` and the `headers` option of `http.sse()` and `http.ndjson()` take the same `HeadersInput` as a request: a header set to `undefined` is removed, also one the client sets for every request.
