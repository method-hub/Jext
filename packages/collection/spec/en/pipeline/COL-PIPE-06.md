# COL-PIPE-06. Iteration and JSON

[Русская версия](../../ru/pipeline/COL-PIPE-06.md)

`MUST` · `done`

Wrappers of arrays, strings (by code point), objects (`[key, value]` pairs), sets and maps are iterable.
`JSON.stringify` of any wrapper writes its value; sets as arrays and maps as objects, like `toJson` (ADR 0007).

Proved by:

- [Array](../../../tests/Unit/Array/ArrayRoot)
- [String](../../../tests/Unit/String/StringRoot)
- [Object](../../../tests/Unit/Object/ObjectRoot)
- [Set](../../../tests/Unit/Set/SetRoot)
- [Map](../../../tests/Unit/Map/MapRoot)
- [`Value.toJSON`](../../../tests/Unit/Value)
- [Wrappers inside JSON](../../../tests/Feature/Collection/Collection.json.test.ts)
