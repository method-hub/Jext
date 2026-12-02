# HTTP-REL-01. Timeout per attempt

[Русская версия](../../ru/reliability/HTTP-REL-01.md)

`MUST` · `done`

`.timeout(ms)` limits each attempt; a timeout gives an `HttpError` with status `0` and the message `The request timed
out after N ms`; `0` turns off the timeout of the client.

Proved by:

- [Unit: Http.send.timeout](../../../tests/Unit/Http/Http.send.timeout.test.ts)
- [Unit: Http.extend.timeout.off](../../../tests/Unit/Http/Http.extend.timeout.off.test.ts)
- [Integration: Http.get.timeout](../../../tests/Integration/Http/Http.get.timeout.test.ts)
- lesson [23.error.timeout](../../../examples/23.error.timeout/en.md)
