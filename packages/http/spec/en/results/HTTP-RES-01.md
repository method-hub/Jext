# HTTP-RES-01. A request never rejects

[Русская версия](../../ru/results/HTTP-RES-01.md)

`MUST` · `done`

Every request and `send()` resolve with `{ data, error }` and never reject.

Proved by:

- [Unit: Http.send.result](../../../tests/Unit/Http/Http.send.result.test.ts)
- [Unit: Http.get.result](../../../tests/Unit/Http/Http.get.result.test.ts)
