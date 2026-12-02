# HTTP-FMT. Response formats

[Русская версия](../ru/formats.md)

How the body of a response becomes a value, by Content-Type or by the format the caller names.

## HTTP-FMT-01

`MUST` · `done`

The format comes from the response, without the caller naming it: decoders are asked in a fixed order and the first that
accepts the response decodes it (the table and the order: `docs/en/ARCHITECTURE.md` › The order of the chain).

Proved by:

- [Feature: Bootstrap](../../tests/Feature/Bootstrap/)
- [Unit: Parsers](../../tests/Unit/Parsers/)

## HTTP-FMT-02

`MUST` · `done`

JSON gives parsed JSON, NDJSON an array, CSV and TSV `string[][]`, URL-encoded `URLSearchParams`, multipart `FormData`,
HTML `Document`, images, audio, video, fonts and PDF a `Blob`, text a string, an attachment a `Blob`, anything else an
`ArrayBuffer`.

Proved by:

- [Integration: Http.send.json](../../tests/Integration/Http/Http.send.json.test.ts)
- [Integration: Http.send.csv](../../tests/Integration/Http/Http.send.csv.test.ts)
- [Integration: Http.send.ndjson](../../tests/Integration/Http/Http.send.ndjson.test.ts)
- [Integration: Http.send.multipart](../../tests/Integration/Http/Http.send.multipart.test.ts)
- [Integration: Http.send.png](../../tests/Integration/Http/Http.send.png.test.ts)
- [Integration: Http.send.fallback](../../tests/Integration/Http/Http.send.fallback.test.ts)
- lesson [30.format.csv](../../examples/30.format.csv/en.md)
- lesson [33.format.blob](../../examples/33.format.blob/en.md)
- lesson [34.format.attachment](../../examples/34.format.attachment/en.md)

## HTTP-FMT-03

`MUST` · `done`

A response without a body (204, 205, 304, `Content-Length: 0`, HEAD) gives `null`, and no decoder tries to read it.

Proved by:

- [Feature: Bootstrap.no-content](../../tests/Feature/Bootstrap/Bootstrap.no-content.test.ts)
- [Integration: Http.send.head](../../tests/Integration/Http/Http.send.head.test.ts)
- lesson [06.head.exists](../../examples/06.head.exists/en.md)

## HTTP-FMT-04

`MUST` · `done`

A declared Content-Type is trusted; the body is sniffed for JSON only when Content-Type is missing.

Proved by:

- [Feature: Bootstrap.json.without-type](../../tests/Feature/Bootstrap/Bootstrap.json.without-type.test.ts)
- [Feature: Bootstrap.text.number-like](../../tests/Feature/Bootstrap/Bootstrap.text.number-like.test.ts)

## HTTP-FMT-05

`MUST` · `done`

`.as(format)` chooses the decoder of a 2xx response by name, and the type of `data` follows the format; the body of an
error response is still decoded by Content-Type.

Proved by:

- [Feature: Bootstrap.as.csv](../../tests/Feature/Bootstrap/Bootstrap.as.csv.test.ts)
- [Unit: Http.send.format](../../tests/Unit/Http/Http.send.format.test.ts)
- [Unit: Http.send.format.error-body](../../tests/Unit/Http/Http.send.format.error-body.test.ts)
- lesson [35.format.as](../../examples/35.format.as/en.md)

## HTTP-FMT-06

`MUST` · `planned`

XML is decoded into a plain object only by the plugin `@metapraxis/jext-http/xml`, with `fast-xml-parser` as its
optional peer dependency. Without the plugin an XML response is a `Document` from the built-in `DOMParser`, and the core
has no runtime dependency.

Proved by:

- lesson [31.format.xml](../../examples/31.format.xml/en.md)

## HTTP-FMT-07

`SHOULD` · `planned`

CSV and TSV are decoded by the plugin `@metapraxis/jext-http/csv`; without it they are text.
