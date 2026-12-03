# COL-PIPE-05. Пустые значения

[English version](../../en/pipeline/COL-PIPE-05.md)

`MUST` · `сделано`

`whenEmpty(step)`, `whenNotEmpty(step)` и `otherwise(fallback)` есть у всех типов. Пусто значит: нет элементов у
массива, Set и Map, нет собственных ключей у объекта, `''` у строки, `NaN` у числа; булево не бывает пустым
(ADR 0007).

Проверяют:

- [`whenEmpty`](../../../tests/Unit/Pipeline/whenEmpty)
- [`whenNotEmpty`](../../../tests/Unit/Pipeline/whenNotEmpty)
- [`otherwise`](../../../tests/Unit/Pipeline/otherwise)
