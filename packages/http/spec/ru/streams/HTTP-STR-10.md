# HTTP-STR-10. Цикл, остановленный раньше, закрывает соединение

[English version](../../en/streams/HTTP-STR-10.md)

`MUST` · `сделано`

`break`, `return` или ошибка в `for await` по событиям или значениям NDJSON закрывают тело и соединение, и тогда, когда
поток событий пришёл как `data` из `get()`, а не из `http.sse()`.

Проверяют:

- [Unit: SseParser.wrap.break](../../../tests/Unit/Parsers/SseParser/SseParser.wrap.break.test.ts),
  [NdjsonParser.values.break](../../../tests/Unit/Parsers/NdjsonParser/NdjsonParser.values.break.test.ts)
- [Feature: Http.sse.chain.break](../../../tests/Feature/Http/Http.sse.chain.break.test.ts),
  [Http.ndjson.stream.break](../../../tests/Feature/Http/Http.ndjson.stream.break.test.ts)
- [Integration: Http.sse.break](../../../tests/Integration/Http/Http.sse.break.test.ts)
