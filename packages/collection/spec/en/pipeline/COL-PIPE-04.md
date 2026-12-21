# COL-PIPE-04. `fork` collects named results

[Русская версия](../../ru/pipeline/COL-PIPE-04.md)

`MUST` · `done`

`fork({ name: callback })` runs every callback on the same value and returns an `ObjectExtensions` with one field per
callback, each typed by its callback (ADR 0007).

Proved by:

- [`fork`](../../../tests/Unit/Pipeline/fork)
