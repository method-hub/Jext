# HTTP-REL-04. Abort

[Русская версия](../../ru/reliability/HTTP-REL-04.md)

`MUST` · `done`

The signal of the caller cancels the request, its retries and their waits, and the request ends with status `0`.

Proved by:

- [Unit: Http.send.aborted](../../../tests/Unit/Http/Http.send.aborted.test.ts)
- [Integration: Http.get.aborted](../../../tests/Integration/Http/Http.get.aborted.test.ts)
- lesson [62.abort.signal](../../../examples/62.abort.signal/en.md)
