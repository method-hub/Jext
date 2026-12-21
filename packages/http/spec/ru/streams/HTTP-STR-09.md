# HTTP-STR-09. id, retry и тип потока событий следуют формату WHATWG

[English version](../../en/streams/HTTP-STR-09.md)

`MUST` · `сделано`

`id:` становится последним id события, когда его блок заканчивается, даже блок без `data:`; пустой `id:` его стирает,
и тогда переподключение не отправляет `Last-Event-ID`. `retry:` меняет паузу, как только пришёл, с `data:` и без.
События нового соединения несут последний id, пока сервер не пришлёт другой. Ответ считается потоком событий, только
если его тип до `;` ровно `text/event-stream`.

Проверяют:

- [Unit: SseParser.events.cursor](../../../tests/Unit/Parsers/SseParser/) (`id-only`, `id-reset`, `retry-only`,
  `carry`), [SseParser.parse.reject.suffix](../../../tests/Unit/Parsers/SseParser/SseParser.parse.reject.suffix.test.ts),
  [SseParser.accepts.parameters](../../../tests/Unit/Parsers/SseParser/SseParser.accepts.parameters.test.ts)
- [Unit: Reconnection](../../../tests/Unit/Delivery/Reconnection/)
- [Feature: Http.sse.reconnect.id-only](../../../tests/Feature/Http/Http.sse.reconnect.id-only.test.ts),
  [Http.sse.reconnect.id-reset](../../../tests/Feature/Http/Http.sse.reconnect.id-reset.test.ts),
  [Http.sse.content-type.suffix](../../../tests/Feature/Http/Http.sse.content-type.suffix.test.ts)
