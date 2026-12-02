# COL-PERF-01. No slower than the libraries

[Русская версия](../../ru/performance/COL-PERF-01.md)

`MUST` · `planned`

Every method that lodash, es-toolkit, remeda or ramda also have is no slower than the fastest of them, at 10,
1 000 and 100 000 items: at least 0.9 of its operations per second. The jext function races the bare functions, the
jext wrapper races the wrappers and pipes (`_()`, remeda `pipe`, ramda `pipe`); a write races on the mutable wrapper.
The method keeps the semantics of the native method it mirrors and returns the same value as the competitors
(ADR 0008).

The races are in [tests/Performance](../../../tests/Performance) and run with `npm run tests:performance`. The
requirement becomes `done` when every race passes.
