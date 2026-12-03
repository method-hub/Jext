# HTTP-STR-09. The id, retry and type of an event stream follow the WHATWG format

[Русская версия](../../ru/streams/HTTP-STR-09.md)

`MUST` · `done`

An `id:` becomes the last event id when its block ends, even a block without `data:`; an empty `id:` clears it, and
then the reconnect sends no `Last-Event-ID`. A `retry:` changes the wait as soon as it arrives, with or without
`data:`. The events of a new connection carry the last event id until the server sends another. A response is an
event stream only when its media type, before any `;`, is exactly `text/event-stream`.

Proved by:

- [Unit: SseParser.events.cursor](../../../tests/Unit/Parsers/SseParser/) (`id-only`, `id-reset`, `retry-only`,
  `carry`), [SseParser.parse.reject.suffix](../../../tests/Unit/Parsers/SseParser/SseParser.parse.reject.suffix.test.ts),
  [SseParser.accepts.parameters](../../../tests/Unit/Parsers/SseParser/SseParser.accepts.parameters.test.ts)
- [Unit: Reconnection](../../../tests/Unit/Delivery/Reconnection/)
- [Feature: Http.sse.reconnect.id-only](../../../tests/Feature/Http/Http.sse.reconnect.id-only.test.ts),
  [Http.sse.reconnect.id-reset](../../../tests/Feature/Http/Http.sse.reconnect.id-reset.test.ts),
  [Http.sse.content-type.suffix](../../../tests/Feature/Http/Http.sse.content-type.suffix.test.ts)
