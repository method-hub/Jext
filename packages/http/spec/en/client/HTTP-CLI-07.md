# HTTP-CLI-07. Your own `fetch`

[Русская версия](../../ru/client/HTTP-CLI-07.md)

`SHOULD` · `done`

`http.extend({ fetch })` sends every request of the client and every connection of its streams through the given
function, called as a plain function; a request with a progress listener goes through the transport of the progress
plugin.

Proved by:

- [Unit: Kit.transport.fetch](../../../tests/Unit/Root/Kit/Kit.transport.fetch.test.ts)
- [Unit: Kit.transport.fetch.unbound](../../../tests/Unit/Root/Kit/Kit.transport.fetch.unbound.test.ts)
- [Feature: Http.fetch](../../../tests/Feature/Http/Http.fetch.test.ts)
- [Feature: Http.fetch.sse](../../../tests/Feature/Http/Http.fetch.sse.test.ts)
