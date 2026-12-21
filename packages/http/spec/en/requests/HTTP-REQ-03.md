# HTTP-REQ-03. A request is immutable

[Русская версия](../../ru/requests/HTTP-REQ-03.md)

`MUST` · `done`

A request is immutable: every chain method returns a new request, so a prepared request can be reused and shared.

Proved by:

- [Unit: FluentRequest.immutable](../../../tests/Unit/Request/FluentRequest/FluentRequest.immutable.test.ts)
