# HTTP-STR. Streams

[Русская версия](../../ru/streams/README.md)

Responses read while they arrive: Server-Sent Events and NDJSON.

| Id | Requirement | Level | Status |
| --- | --- | --- | --- |
| [HTTP-STR-01](HTTP-STR-01.md) | `http.sse()` is a lazy async iterable | `MUST` | `done` |
| [HTTP-STR-02](HTTP-STR-02.md) | Any method, body and headers | `MUST` | `done` |
| [HTTP-STR-03](HTTP-STR-03.md) | Reconnect | `MUST` | `done` |
| [HTTP-STR-04](HTTP-STR-04.md) | Event data and `.json()` | `MUST` | `done` |
| [HTTP-STR-05](HTTP-STR-05.md) | Stream errors are thrown | `MUST` | `done` |
| [HTTP-STR-06](HTTP-STR-06.md) | Client settings apply to a stream | `MUST` | `done` |
| [HTTP-STR-07](HTTP-STR-07.md) | NDJSON stream | `MUST` | `planned` |
| [HTTP-STR-08](HTTP-STR-08.md) | SSE is a plugin | `MUST` | `planned` |
