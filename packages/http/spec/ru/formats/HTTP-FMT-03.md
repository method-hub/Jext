# HTTP-FMT-03. Ответ без тела даёт `null`

[English version](../../en/formats/HTTP-FMT-03.md)

`MUST` · `сделано`

Ответ без тела (204, 205, 304, `Content-Length: 0`, HEAD) даёт `null`, и ни один декодер не пытается его читать. Тело
без Content-Type, которое оказалось пустым (chunked, без Content-Length), тоже даёт `null`.

Проверяют:

- [Feature: Http.no-content](../../../tests/Feature/Http/Http.no-content.test.ts)
- [Feature: Http.error.empty](../../../tests/Feature/Http/Http.error.empty.test.ts)
- [Unit: Root.decode.fallback.empty](../../../tests/Unit/Root/Root.decode.fallback.empty.test.ts)
- [Integration: Http.send.head](../../../tests/Integration/Http/Http.send.head.test.ts)
- урок [06.head.exists](../../../examples/06.head.exists/ru.md)
