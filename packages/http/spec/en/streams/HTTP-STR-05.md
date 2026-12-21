# HTTP-STR-05. Stream errors are thrown

[Русская версия](../../ru/streams/HTTP-STR-05.md)

`MUST` · `done`

Errors are thrown from the loop as `HttpError` (an error status, a response that is not an event stream, a failed hook);
an abort and `break` close the connection and end the loop without an error.

Proved by:

- [Unit: Http.sse.error.status](../../../tests/Unit/Http/Http.sse.error.status.test.ts)
- [Unit: Http.sse.not-event-stream](../../../tests/Unit/Http/Http.sse.not-event-stream.test.ts)
- [Unit: Http.sse.abort](../../../tests/Unit/Http/Http.sse.abort.test.ts)
- [Unit: Http.sse.break](../../../tests/Unit/Http/Http.sse.break.test.ts)
