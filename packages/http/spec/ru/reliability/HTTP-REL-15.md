# HTTP-REL-15. Ограничение запросов в полёте и их частоты

[English version](../../en/reliability/HTTP-REL-15.md)

`SHOULD` · `сделано`

С плагином `@metapraxis/jext-http/queue` опция `queue: { limit, rate }` держит не больше `limit` запросов клиента в
ожидании ответа и запускает не больше `rate.count` за `rate.per` мс, включая повторные попытки плагина retry; остальные стартуют в
порядке поступления. Ответ из
кэша или общий ответ dedupe места не занимает, а ждущий запрос уходит из очереди, когда его сигнал отменён
([ADR 0027](../../../adr/ru/0027-auth-queue-paginate-mock-plugins.md)).

Проверяют:

- [Unit: Queue.share](../../../tests/Unit/Delivery/Queue/), [Queue.clear.next](../../../tests/Unit/Delivery/Queue/Queue.clear.next.test.ts)
- [Feature: Http.queue](../../../tests/Feature/Http/Http.queue.test.ts),
  [Http.queue.rate.retry](../../../tests/Feature/Http/Http.queue.rate.retry.test.ts), [Http.queue.missing](../../../tests/Feature/Http/Http.queue.missing.test.ts)
- [Unit: Http.extend.use.types.queue](../../../tests/Unit/Http/Http.extend.use.types.queue.test.ts)
