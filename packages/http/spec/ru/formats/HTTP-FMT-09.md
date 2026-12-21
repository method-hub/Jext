# HTTP-FMT-09. JSON узнаётся по типу целиком

[English version](../../en/formats/HTTP-FMT-09.md)

`MUST` · `сделано`

Ядро разбирает ответ как JSON, только если его тип до `;` это `application/json` или кончается на `+json`, с любыми
параметрами. Тип, который лишь начинается так же (`application/jsonl`, `application/jsonlines`, `application/json-seq`,
`…+json-seq`), не JSON: с плагином ndjson JSON Lines дают массив значений, без него строку.

Проверяют:

- [Unit: JsonParser.parse.reject.lookalike](../../../tests/Unit/Parsers/JsonParser/JsonParser.parse.reject.lookalike.test.ts),
  [JsonParser.parse.accept.parameters](../../../tests/Unit/Parsers/JsonParser/JsonParser.parse.accept.parameters.test.ts)
- [Feature: Http.ndjson.json-lines](../../../tests/Feature/Http/Http.ndjson.json-lines.test.ts),
  [Http.core.json-lines](../../../tests/Feature/Http/Http.core.json-lines.test.ts)
