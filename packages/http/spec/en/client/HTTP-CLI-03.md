# HTTP-CLI-03. Client headers

[Русская версия](../../ru/client/HTTP-CLI-03.md)

`MUST` · `done`

Client headers are merged, a header set again wins, and the headers of a request go above the headers of its client.

Proved by:

- [Unit: Http.extend.headers](../../../tests/Unit/Http/Http.extend.headers.test.ts)
- lesson [51.client.auth](../../../examples/51.client.auth/en.md)
