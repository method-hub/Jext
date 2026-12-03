# HTTP-REL-12. Изменение сбрасывает кэш, как бы его ни отправили

[English version](../../en/reliability/HTTP-REL-12.md)

`SHOULD` · `сделано`

POST, PUT, PATCH или DELETE сбрасывает сохранённые ответы из HTTP-REL-08 и тогда, когда отправлен объектом `Request`
или с обработчиком прогресса. В браузере относительный сохранённый URL и абсолютный URL изменения совпадают: оба
разрешаются относительно страницы. GET, отправленный до изменения или до `clearCache()` и ответивший после него, всё
так же отвечает своему вызывающему, но его ответ не сохраняется.

Проверяют:

- [Unit: Store.share.change.request](../../../tests/Unit/Delivery/Store/Store.share.change.request.test.ts),
  [Store.share.change.progress](../../../tests/Unit/Delivery/Store/Store.share.change.progress.test.ts),
  [Store.share.change.race](../../../tests/Unit/Delivery/Store/Store.share.change.race.test.ts),
  [Store.path.page](../../../tests/Unit/Delivery/Store/Store.path.page.test.ts)
- [Feature: Http.cache.change.request](../../../tests/Feature/Http/Http.cache.change.request.test.ts),
  [Http.cache.change.race](../../../tests/Feature/Http/Http.cache.change.race.test.ts)
