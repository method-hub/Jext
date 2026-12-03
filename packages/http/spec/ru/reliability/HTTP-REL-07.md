# HTTP-REL-07. Кэш ответов GET

[English version](../../en/reliability/HTTP-REL-07.md)

`SHOULD` · `сделано`

Плагин cache `@metapraxis/jext-http/cache` добавляет клиенту и запросу опцию `cache: { ttl, stale, limit } | false`. GET
со строковым URL получает ответ из памяти, пока сохранённый ответ моложе `ttl`, сразу и с обновлением в фоне, пока он
моложе `ttl + stale`, а иначе после запроса с `If-None-Match` и `If-Modified-Since` сохранённого ответа, где `304`
возвращает сохранённое тело. Хранится только `200` без `Cache-Control: no-store`, не больше `limit` ответов; `200` с ним удаляет сохранённый
ответ ([ADR 0022](../../../adr/ru/0022-cache-consistency.md)). Одинаковые
обновления отправляют один запрос. Без плагина опция даёт `HttpError`, который его называет.

Проверяют:

- [Unit: Store.share](../../../tests/Unit/Delivery/Store/)
- [Unit: Store.share.no-store](../../../tests/Unit/Delivery/Store/Store.share.no-store.test.ts)
- [Unit: Kit.share.chain](../../../tests/Unit/Root/Kit/Kit.share.chain.test.ts)
- [Feature: Http.cache](../../../tests/Feature/Http/Http.cache.test.ts),
  [Http.cache.etag](../../../tests/Feature/Http/Http.cache.etag.test.ts),
  [Http.cache.stale](../../../tests/Feature/Http/Http.cache.stale.test.ts),
  [Http.cache.off](../../../tests/Feature/Http/Http.cache.off.test.ts),
  [Http.cache.dedupe](../../../tests/Feature/Http/Http.cache.dedupe.test.ts),
  [Http.core.cache](../../../tests/Feature/Http/Http.core.cache.test.ts),
  [Http.cache.no-store](../../../tests/Feature/Http/Http.cache.no-store.test.ts)
- урок [64.cache.ttl](../../../examples/64.cache.ttl/ru.md)
