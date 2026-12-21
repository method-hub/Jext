# Keep a response for a minute

[Русская версия](ru.md)

A page asks for `GET /counter` twice, one call after the other. The server counts the requests it got, so every tab
returns `[1, 1]`: the second answer comes from memory. Without a cache it would be 1 and 2.

<!-- @variants -->

## What differs

- **jext** installs the `cache` plugin on its client, `http.extend({ use: [cache] })` from
  `@metapraxis/jext-http/cache`: the core reads JSON and text, and without it `.cache()` and the `cache` option are not
  in the types.
- **jext** keeps a response for `cache: { ttl }` ms, on the client or on one request with `.cache({ ttl })`. `stale`
  returns an older response at once and refreshes it in the background, an `ETag` or `Last-Modified` turns the next
  request into a revalidation that a `304` answers with the stored body, and a POST, PUT, PATCH or DELETE that succeeds
  drops the responses of its path. `.cache(false)` asks the server.
- **fetch**, **XMLHttpRequest**, **axios**, **ky** and **ofetch** have no cache of their own: a `Map` of values with the
  time they were stored does the job by hand, without revalidation or invalidation.
