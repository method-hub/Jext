# HTTP-REQ-08. `send()` is the low-level call

[Русская версия](../../ru/requests/HTTP-REQ-08.md)

`MUST` · `done`

`http.send(url, init, options?)` stays the low-level call: it takes a URL or a `Request` and the settings of `fetch`; a
`Request` is sent as it is.

Proved by:

- [Unit: Http.send.options](../../../tests/Unit/Http/Http.send.options.test.ts)
- [Unit: Http.send.default-options](../../../tests/Unit/Http/Http.send.default-options.test.ts)
