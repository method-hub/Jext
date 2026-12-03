---
'@metapraxis/jext-http': minor
---

Add `.unwrap()` (the data, or the error thrown), `.as('response')` (the `Response` with its body not read), `undefined` in `.headers()` and `extend({ headers })` to remove a header of the client, `HttpError.toJSON()` for logs, and `ExtraRequestInit` to declare fields of `fetch` such as `dispatcher` or `next`.
