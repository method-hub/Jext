# COL-PIPE-06. Перебор и JSON

[English version](../../en/pipeline/COL-PIPE-06.md)

`MUST` · `сделано`

Обёртки массивов, строк (по кодовым точкам), объектов (пары `[ключ, значение]`), Set и Map перебираемы.
`JSON.stringify` любой обёртки пишет её значение; Set как массив, Map как объект, как `toJson` (ADR 0007).

Проверяют:

- [Array](../../../tests/Unit/Array/ArrayRoot)
- [String](../../../tests/Unit/String/StringRoot)
- [Object](../../../tests/Unit/Object/ObjectRoot)
- [Set](../../../tests/Unit/Set/SetRoot)
- [Map](../../../tests/Unit/Map/MapRoot)
- [`Value.toJSON`](../../../tests/Unit/Value)
- [Обёртки внутри JSON](../../../tests/Feature/Collection/Collection.json.test.ts)
