---
'@metapraxis/jext-http': minor
---

Retries move into the retry plugin: `.retry()` and the `retry` option need `http.extend({ use: [retry] })` from `@metapraxis/jext-http/retry`; the core shrinks from 3.94 KB to 3.33 KB. `http` is marked pure, so a bundle that imports only types or `HttpError` drops the client.
