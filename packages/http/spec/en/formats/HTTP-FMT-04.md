# HTTP-FMT-04. Content-Type is trusted

[Русская версия](../../ru/formats/HTTP-FMT-04.md)

`MUST` · `done`

A declared Content-Type is trusted; the body is sniffed for JSON only when Content-Type is missing.

Proved by:

- [Feature: Bootstrap.json.without-type](../../../tests/Feature/Bootstrap/Bootstrap.json.without-type.test.ts)
- [Feature: Bootstrap.text.number-like](../../../tests/Feature/Bootstrap/Bootstrap.text.number-like.test.ts)
