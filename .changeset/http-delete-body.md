---
'@metapraxis/jext-http': minor
---

`http.delete()` accepts a body like `post`, `put` and `patch`: it returns a `BodyRequest` (`.body()`, and `.onUploadProgress()` with the progress plugin) and takes `BodyRequestOptions` (`body`).
