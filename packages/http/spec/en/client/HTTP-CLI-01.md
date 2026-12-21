# HTTP-CLI-01. `extend()` returns a new client

[Русская версия](../../ru/client/HTTP-CLI-01.md)

`MUST` · `done`

`extend(options)` returns a new client and leaves the client it was called on as it was; there are no global defaults.

Proved by:

- [Unit: Http.extend.immutable](../../../tests/Unit/Http/Http.extend.immutable.test.ts)
- lesson [53.client.extend.nested](../../../examples/53.client.extend.nested/en.md)
