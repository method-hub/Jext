---
'@metapraxis/jext-http': patch
---

A timeout while the body is read says `The request timed out after N ms` and keeps the status and the response; a `Request` object is cloned for every attempt, so a retry sends its body again; a `Retry-After` or `retry:` longer than a timer holds is not waited for instead of repeating at once; a download listener of the progress plugin goes through the `fetch` of the client; `.query()` after a path that ends with `&` starts the query with `?`.
