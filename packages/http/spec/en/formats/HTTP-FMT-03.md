# HTTP-FMT-03. A response without a body gives `null`

[Русская версия](../../ru/formats/HTTP-FMT-03.md)

`MUST` · `done`

A response without a body (204, 205, 304, `Content-Length: 0`, HEAD) gives `null`, and no decoder tries to read it. A
body without Content-Type that turns out empty (chunked, without Content-Length) gives `null` too.

Proved by:

- [Feature: Http.no-content](../../../tests/Feature/Http/Http.no-content.test.ts)
- [Feature: Http.error.empty](../../../tests/Feature/Http/Http.error.empty.test.ts)
- [Unit: Root.decode.fallback.empty](../../../tests/Unit/Root/Root.decode.fallback.empty.test.ts)
- [Integration: Http.send.head](../../../tests/Integration/Http/Http.send.head.test.ts)
- lesson [06.head.exists](../../../examples/06.head.exists/en.md)
