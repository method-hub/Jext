# HTTP-FMT-03. Ответ без тела даёт `null`

[English version](../../en/formats/HTTP-FMT-03.md)

`MUST` · `сделано`

Ответ без тела (204, 205, 304, `Content-Length: 0`, HEAD) даёт `null`, и ни один декодер не пытается его читать.

Проверяют:

- [Feature: Bootstrap.no-content](../../../tests/Feature/Bootstrap/Bootstrap.no-content.test.ts)
- [Integration: Http.send.head](../../../tests/Integration/Http/Http.send.head.test.ts)
- урок [06.head.exists](../../../examples/06.head.exists/ru.md)
