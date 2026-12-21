---
'@metapraxis/jext-http': minor
---

The same-origin plugin (`@metapraxis/jext-http/same-origin`) adds `sameOrigin: true`: an absolute URL that leads to another origin than `baseUrl` fails with an `HttpError` and is not sent, so the headers of the client never reach another server.
