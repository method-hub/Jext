# HTTP-FMT-06. XML — плагин

[English version](../../en/formats/HTTP-FMT-06.md)

`MUST` · `сделано`

XML декодируется в простой объект только плагином `@metapraxis/jext-http/xml`, а `fast-xml-parser` — его необязательная
peer-зависимость. Без плагина XML-ответ — это строка, и у ядра нет зависимостей во время выполнения
([ADR 0012](../../../adr/ru/0012-plugins.md)).

Проверяют:

- [Feature: Http.xml](../../../tests/Feature/Http/Http.xml.test.ts)
- [Integration: Http.send.xml](../../../tests/Integration/Http/Http.send.xml.test.ts)
- [Feature: Http.core.text](../../../tests/Feature/Http/Http.core.text.test.ts)
- урок [31.format.xml](../../../examples/31.format.xml/ru.md)
