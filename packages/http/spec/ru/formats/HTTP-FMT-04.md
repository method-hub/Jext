# HTTP-FMT-04. Content-Type принимается на веру

[English version](../../en/formats/HTTP-FMT-04.md)

`MUST` · `сделано`

Объявленному Content-Type доверяют; JSON угадывается по телу, только когда Content-Type нет.

Проверяют:

- [Feature: Bootstrap.json.without-type](../../../tests/Feature/Bootstrap/Bootstrap.json.without-type.test.ts)
- [Feature: Bootstrap.text.number-like](../../../tests/Feature/Bootstrap/Bootstrap.text.number-like.test.ts)
