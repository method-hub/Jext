# HTTP-FMT-04. Content-Type принимается на веру

[English version](../../en/formats/HTTP-FMT-04.md)

`MUST` · `сделано`

Объявленному Content-Type доверяют; JSON угадывается по телу, только когда Content-Type нет.

Проверяют:

- [Feature: Http.json.without-type](../../../tests/Feature/Http/Http.json.without-type.test.ts)
- [Feature: Http.text.number-like](../../../tests/Feature/Http/Http.text.number-like.test.ts)
