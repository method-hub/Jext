# HTTP-REQ-09. Options of fetch

[Русская версия](../../ru/requests/HTTP-REQ-09.md)

`MUST` · `done`

Any field of `RequestInit` other than the method, body, headers, signal and keepalive (`credentials`, `cache`, `mode`,
`redirect`, `referrerPolicy`, `priority`, `integrity`, `dispatcher` on Node) reaches `fetch`: from `.init()` or the
`init` option of a request, over the `init` of the client field by field; `extend()` merges the `init` of the
clients the same way. The method, the body, the headers, the signal and keepalive of the request always win.

Proved by:

- [Unit: FluentRequest.init](../../../tests/Unit/Request/FluentRequest/FluentRequest.init.test.ts)
- [Unit: FluentRequest.init.options](../../../tests/Unit/Request/FluentRequest/FluentRequest.init.options.test.ts)
- [Unit: FluentRequest.init.own](../../../tests/Unit/Request/FluentRequest/FluentRequest.init.own.test.ts)
- [Unit: FluentRequest.init.immutable](../../../tests/Unit/Request/FluentRequest/FluentRequest.init.immutable.test.ts)
- [Feature: Http.init](../../../tests/Feature/Http/Http.init.test.ts)
- [Feature: Http.init.extend](../../../tests/Feature/Http/Http.init.extend.test.ts)
