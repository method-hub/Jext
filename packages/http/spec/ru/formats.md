# HTTP-FMT. Форматы ответа

[English version](../en/formats.md)

Как тело ответа становится значением: по Content-Type или по формату, который назвал вызывающий.

## HTTP-FMT-01

`MUST` · `сделано`

Формат определяется по ответу, без участия вызывающего: декодеры опрашиваются в постоянном порядке, и ответ декодирует
первый, кто его принял (таблица и порядок: `docs/ru/ARCHITECTURE.md`, раздел о порядке цепочки).

Проверяют:

- [Feature: Bootstrap](../../tests/Feature/Bootstrap/)
- [Unit: Parsers](../../tests/Unit/Parsers/)

## HTTP-FMT-02

`MUST` · `сделано`

JSON даёт разобранный JSON, NDJSON — массив, CSV и TSV — `string[][]`, URL-encoded — `URLSearchParams`, multipart —
`FormData`, HTML — `Document`, картинки, аудио, видео, шрифты и PDF — `Blob`, текст — строку, вложение — `Blob`, всё
остальное — `ArrayBuffer`.

Проверяют:

- [Integration: Http.send.json](../../tests/Integration/Http/Http.send.json.test.ts)
- [Integration: Http.send.csv](../../tests/Integration/Http/Http.send.csv.test.ts)
- [Integration: Http.send.ndjson](../../tests/Integration/Http/Http.send.ndjson.test.ts)
- [Integration: Http.send.multipart](../../tests/Integration/Http/Http.send.multipart.test.ts)
- [Integration: Http.send.png](../../tests/Integration/Http/Http.send.png.test.ts)
- [Integration: Http.send.fallback](../../tests/Integration/Http/Http.send.fallback.test.ts)
- урок [30.format.csv](../../examples/30.format.csv/ru.md)
- урок [33.format.blob](../../examples/33.format.blob/ru.md)
- урок [34.format.attachment](../../examples/34.format.attachment/ru.md)

## HTTP-FMT-03

`MUST` · `сделано`

Ответ без тела (204, 205, 304, `Content-Length: 0`, HEAD) даёт `null`, и ни один декодер не пытается его читать.

Проверяют:

- [Feature: Bootstrap.no-content](../../tests/Feature/Bootstrap/Bootstrap.no-content.test.ts)
- [Integration: Http.send.head](../../tests/Integration/Http/Http.send.head.test.ts)
- урок [06.head.exists](../../examples/06.head.exists/ru.md)

## HTTP-FMT-04

`MUST` · `сделано`

Объявленному Content-Type доверяют; JSON угадывается по телу, только когда Content-Type нет.

Проверяют:

- [Feature: Bootstrap.json.without-type](../../tests/Feature/Bootstrap/Bootstrap.json.without-type.test.ts)
- [Feature: Bootstrap.text.number-like](../../tests/Feature/Bootstrap/Bootstrap.text.number-like.test.ts)

## HTTP-FMT-05

`MUST` · `сделано`

`.as(format)` выбирает декодер ответа 2xx по имени, и тип `data` следует за форматом; тело ответа с ошибкой по-прежнему
декодируется по Content-Type.

Проверяют:

- [Feature: Bootstrap.as.csv](../../tests/Feature/Bootstrap/Bootstrap.as.csv.test.ts)
- [Unit: Http.send.format](../../tests/Unit/Http/Http.send.format.test.ts)
- [Unit: Http.send.format.error-body](../../tests/Unit/Http/Http.send.format.error-body.test.ts)
- урок [35.format.as](../../examples/35.format.as/ru.md)

## HTTP-FMT-06

`MUST` · `в плане`

XML декодируется в простой объект только плагином `@metapraxis/jext-http/xml`, а `fast-xml-parser` — его необязательная
peer-зависимость. Без плагина XML-ответ — это `Document` от встроенного `DOMParser`, и у ядра нет зависимостей во время
выполнения.

Проверяют:

- урок [31.format.xml](../../examples/31.format.xml/ru.md)

## HTTP-FMT-07

`SHOULD` · `в плане`

CSV и TSV декодирует плагин `@metapraxis/jext-http/csv`; без него они приходят текстом.
