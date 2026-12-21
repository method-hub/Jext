# HTTP-REQ-02. A request is lazy

[Русская версия](../../ru/requests/HTTP-REQ-02.md)

`MUST` · `done`

A request is lazy: nothing is sent until it is awaited, and it is sent only once; awaiting it again gives the same
result.

Proved by:

- [Unit: FluentRequest.then.lazy](../../../tests/Unit/Request/FluentRequest/FluentRequest.then.lazy.test.ts)
- [Unit: FluentRequest.reuse](../../../tests/Unit/Request/FluentRequest/FluentRequest.reuse.test.ts)
