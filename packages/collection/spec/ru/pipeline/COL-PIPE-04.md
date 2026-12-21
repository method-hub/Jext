# COL-PIPE-04. `fork` собирает результаты по именам

[English version](../../en/pipeline/COL-PIPE-04.md)

`MUST` · `сделано`

`fork({ name: callback })` вызывает каждый колбэк с одним и тем же значением и возвращает `ObjectExtensions` с полем
на каждый колбэк, тип каждого поля берётся из его колбэка (ADR 0007).

Проверяют:

- [`fork`](../../../tests/Unit/Pipeline/fork)
