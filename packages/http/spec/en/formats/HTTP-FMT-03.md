# HTTP-FMT-03. A response without a body gives `null`

[Русская версия](../../ru/formats/HTTP-FMT-03.md)

`MUST` · `done`

A response without a body (204, 205, 304, `Content-Length: 0`, HEAD) gives `null`, and no decoder tries to read it.

Proved by:

- [Feature: Bootstrap.no-content](../../../tests/Feature/Bootstrap/Bootstrap.no-content.test.ts)
- [Integration: Http.send.head](../../../tests/Integration/Http/Http.send.head.test.ts)
- lesson [06.head.exists](../../../examples/06.head.exists/en.md)
