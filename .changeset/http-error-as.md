---
'@metapraxis/jext-http': minor
---

`errorAs` sets the format of an error body, on a client (`http.extend({ errorAs: 'json' })`) or on a request (`.errorAs('json')`), for a server that sends JSON errors as `text/plain`. `.as()` still changes only a 2xx body.
