# HTTP-FMT-02. Что даёт каждый формат

[English version](../../en/formats/HTTP-FMT-02.md)

`MUST` · `сделано`

JSON даёт разобранный JSON, NDJSON — массив, CSV и TSV — `string[][]`, URL-encoded — `URLSearchParams`, multipart —
`FormData`, HTML — `Document`, картинки, аудио, видео, шрифты и PDF — `Blob`, текст — строку, вложение — `Blob`, всё
остальное — `ArrayBuffer`. JSON и текст разбирает ядро, остальные форматы — их плагин
([ADR 0012](../../../adr/ru/0012-plugins.md)), а без него ядро: строкой или `ArrayBuffer`.

Проверяют:

- [Integration: Http.send.json](../../../tests/Integration/Http/Http.send.json.test.ts)
- [Integration: Http.send.csv](../../../tests/Integration/Http/Http.send.csv.test.ts)
- [Integration: Http.send.ndjson](../../../tests/Integration/Http/Http.send.ndjson.test.ts)
- [Integration: Http.send.multipart](../../../tests/Integration/Http/Http.send.multipart.test.ts)
- [Integration: Http.send.png](../../../tests/Integration/Http/Http.send.png.test.ts)
- [Integration: Http.send.fallback](../../../tests/Integration/Http/Http.send.fallback.test.ts)
- урок [30.format.csv](../../../examples/30.format.csv/ru.md)
- урок [33.format.blob](../../../examples/33.format.blob/ru.md)
- урок [34.format.attachment](../../../examples/34.format.attachment/ru.md)
