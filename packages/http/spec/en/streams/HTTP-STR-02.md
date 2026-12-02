# HTTP-STR-02. Any method, body and headers

[Русская версия](../../ru/streams/HTTP-STR-02.md)

`MUST` · `done`

A stream can be a GET or a POST with a body and any headers, which `EventSource` cannot do.

Proved by:

- [Integration: Http.sse.post](../../../tests/Integration/Http/Http.sse.post.test.ts)
- lesson [82.sse.post](../../../examples/82.sse.post/en.md)
