# COL-PIPE-03. `pipe` changes the type

[Русская версия](../../ru/pipeline/COL-PIPE-03.md)

`MUST` · `done`

`pipe(...steps)` passes the value through one to eight functions, each receiving the previous result, and wraps the
last result as `collection()` would; a value without a wrapper is returned as it is. The type of the result follows
the last function (ADR 0007).

Proved by:

- [`pipe`](../../../tests/Unit/Pipeline/pipe)
