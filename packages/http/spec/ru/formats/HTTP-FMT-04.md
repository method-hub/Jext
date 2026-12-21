# HTTP-FMT-04. Content-Type принимается на веру

[English version](../../en/formats/HTTP-FMT-04.md)

`MUST` · `сделано`

Объявленному Content-Type доверяют; JSON угадывается по телу, только когда Content-Type нет,
и тело, оказавшееся JSON, разбирается один раз: данными становится значение, разобранное при пробе.

Проверяют:

- [Feature: Http.json.without-type](../../../tests/Feature/Http/Http.json.without-type.test.ts)
- [Feature: Http.text.number-like](../../../tests/Feature/Http/Http.text.number-like.test.ts)
- [Unit: JsonParser.wrap.sniffed](../../../tests/Unit/Parsers/JsonParser/JsonParser.wrap.sniffed.test.ts)
- [Unit: JsonParser.wrap.sniffed.once](../../../tests/Unit/Parsers/JsonParser/JsonParser.wrap.sniffed.once.test.ts)
