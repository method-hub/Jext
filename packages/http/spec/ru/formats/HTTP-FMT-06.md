# HTTP-FMT-06. XML — плагин

[English version](../../en/formats/HTTP-FMT-06.md)

`MUST` · `в плане`

XML декодируется в простой объект только плагином `@metapraxis/jext-http/xml`, а `fast-xml-parser` — его необязательная
peer-зависимость. Без плагина XML-ответ — это `Document` от встроенного `DOMParser`, и у ядра нет зависимостей во время
выполнения.

Проверяют:

- урок [31.format.xml](../../../examples/31.format.xml/ru.md)
