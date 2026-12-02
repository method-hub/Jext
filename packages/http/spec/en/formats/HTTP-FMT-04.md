# HTTP-FMT-04. Content-Type is trusted

[Русская версия](../../ru/formats/HTTP-FMT-04.md)

`MUST` · `done`

A declared Content-Type is trusted; the body is sniffed for JSON only when Content-Type is missing.

Proved by:

- [Feature: Http.json.without-type](../../../tests/Feature/Http/Http.json.without-type.test.ts)
- [Feature: Http.text.number-like](../../../tests/Feature/Http/Http.text.number-like.test.ts)
