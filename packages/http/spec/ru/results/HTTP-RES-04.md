# HTTP-RES-04. Нечитаемое тело 2xx — ошибка

[English version](../../en/results/HTTP-RES-04.md)

`MUST` · `сделано`

Тело 2xx, которое нельзя прочитать или декодировать, даёт `HttpError` со статусом ответа и ошибкой в `cause`.

Проверяют:

- [Unit: Http.send.decode-error](../../../tests/Unit/Http/Http.send.decode-error.test.ts)
- [Integration: Http.send.invalid-json](../../../tests/Integration/Http/Http.send.invalid-json.test.ts)
- [Unit: XmlParser.wrap.malformed](../../../tests/Unit/Parsers/XmlParser/XmlParser.wrap.malformed.test.ts),
  [Feature: Http.xml.malformed](../../../tests/Feature/Http/Http.xml.malformed.test.ts)
- урок [24.error.invalid-json](../../../examples/24.error.invalid-json/ru.md)
