# HTTP-REQ-07. Headers, signal and keepalive

[Русская версия](../../ru/requests/HTTP-REQ-07.md)

`MUST` · `done`

`headers()` adds headers, a header set again replaces the earlier value; `signal()` and `keepalive()` pass to `fetch`; a
second `signal()` is added to the first, so either one aborts the request.

Proved by:

- [Unit: FluentRequest.headers.merge](../../../tests/Unit/Request/FluentRequest/FluentRequest.headers.merge.test.ts)
- [Unit: FluentRequest.signal](../../../tests/Unit/Request/FluentRequest/FluentRequest.signal.test.ts)
- [Unit: FluentRequest.signal.combined](../../../tests/Unit/Request/FluentRequest/FluentRequest.signal.combined.test.ts)
- lesson [03.get.headers](../../../examples/03.get.headers/en.md)
