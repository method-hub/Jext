# HTTP-REQ-12. Fields of fetch the app declares

[Русская версия](../../ru/requests/HTTP-REQ-12.md)

`SHOULD` · `done`

An app adds the fields of `fetch` of its runtime or framework (`dispatcher`, `next`) by augmenting `ExtraRequestInit`;
`.init()` and the `init` of a client then accept them and hand them to `fetch` as they are.

Proved by:

- [Unit: Http.init.types.extra](../../../tests/Unit/Http/Http.init.types.extra.test.ts)
- [Unit: FluentRequest.init](../../../tests/Unit/Request/FluentRequest/FluentRequest.init.test.ts)
