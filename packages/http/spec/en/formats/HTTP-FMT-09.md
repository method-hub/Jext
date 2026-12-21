# HTTP-FMT-09. JSON is recognised by its whole media type

[Русская версия](../../ru/formats/HTTP-FMT-09.md)

`MUST` · `done`

The core decodes a response as JSON only when its media type, before any `;`, is `application/json` or ends with
`+json`, with any parameters. A type that only starts like it (`application/jsonl`, `application/jsonlines`,
`application/json-seq`, `…+json-seq`) is not JSON: with the ndjson plugin JSON Lines give an array of values, without it
a string.

Proved by:

- [Unit: JsonParser.parse.reject.lookalike](../../../tests/Unit/Parsers/JsonParser/JsonParser.parse.reject.lookalike.test.ts),
  [JsonParser.parse.accept.parameters](../../../tests/Unit/Parsers/JsonParser/JsonParser.parse.accept.parameters.test.ts)
- [Feature: Http.ndjson.json-lines](../../../tests/Feature/Http/Http.ndjson.json-lines.test.ts),
  [Http.core.json-lines](../../../tests/Feature/Http/Http.core.json-lines.test.ts)
