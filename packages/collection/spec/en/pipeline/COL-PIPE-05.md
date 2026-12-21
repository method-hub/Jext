# COL-PIPE-05. Empty values

[Русская версия](../../ru/pipeline/COL-PIPE-05.md)

`MUST` · `done`

`whenEmpty(step)`, `whenNotEmpty(step)` and `otherwise(fallback)` exist for every type. Empty means no elements for an
array, a set and a map, no own keys for an object, `''` for a string, `NaN` for a number; a boolean is never empty
(ADR 0007).

Proved by:

- [`whenEmpty`](../../../tests/Unit/Pipeline/whenEmpty)
- [`whenNotEmpty`](../../../tests/Unit/Pipeline/whenNotEmpty)
- [`otherwise`](../../../tests/Unit/Pipeline/otherwise)
