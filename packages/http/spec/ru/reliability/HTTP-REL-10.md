# HTTP-REL-10. Сброс кэша при входе и выходе

[English version](../../en/reliability/HTTP-REL-10.md)

`SHOULD` · `сделано`

У клиента с плагином cache есть `clearCache()`. После него не возвращается ни один сохранённый ответ, и запрос не
присоединяется к запросу, отправленному до него, с плагином dedupe и без; запрос, отправленный до него, всё так же
отвечает своему вызывающему, но его ответ не сохраняется. У клиента без плагина такого метода в типе нет.

Проверяют:

- [Unit: Store.clear](../../../tests/Unit/Delivery/Store/Store.clear.test.ts),
  [Store.clear.in-flight](../../../tests/Unit/Delivery/Store/Store.clear.in-flight.test.ts),
  [Store.clear.next](../../../tests/Unit/Delivery/Store/Store.clear.next.test.ts)
- [Unit: Inflight.clear](../../../tests/Unit/Delivery/Inflight/Inflight.clear.test.ts),
  [Inflight.clear.next](../../../tests/Unit/Delivery/Inflight/Inflight.clear.next.test.ts)
- [Unit: Http.extend.use.types.clear-cache](../../../tests/Unit/Http/Http.extend.use.types.clear-cache.test.ts)
- [Feature: Http.cache.clear](../../../tests/Feature/Http/Http.cache.clear.test.ts)
