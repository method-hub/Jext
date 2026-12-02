# HTTP-FMT-02. What each format gives

[Русская версия](../../ru/formats/HTTP-FMT-02.md)

`MUST` · `done`

JSON gives parsed JSON, NDJSON an array, CSV and TSV `string[][]`, URL-encoded `URLSearchParams`, multipart `FormData`,
HTML `Document`, images, audio, video, fonts and PDF a `Blob`, text a string, an attachment a `Blob`, anything else an
`ArrayBuffer`. JSON and text are decoded by the core; the other formats by their plugin
([ADR 0012](../../../adr/en/0012-plugins.md)), and without it by the core: as a string, or as an `ArrayBuffer`.

Proved by:

- [Integration: Http.send.json](../../../tests/Integration/Http/Http.send.json.test.ts)
- [Integration: Http.send.csv](../../../tests/Integration/Http/Http.send.csv.test.ts)
- [Integration: Http.send.ndjson](../../../tests/Integration/Http/Http.send.ndjson.test.ts)
- [Integration: Http.send.multipart](../../../tests/Integration/Http/Http.send.multipart.test.ts)
- [Integration: Http.send.png](../../../tests/Integration/Http/Http.send.png.test.ts)
- [Integration: Http.send.fallback](../../../tests/Integration/Http/Http.send.fallback.test.ts)
- lesson [30.format.csv](../../../examples/30.format.csv/en.md)
- lesson [33.format.blob](../../../examples/33.format.blob/en.md)
- lesson [34.format.attachment](../../../examples/34.format.attachment/en.md)
