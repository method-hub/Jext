# HTTP-REL-08. Запрос, который меняет данные, сбрасывает кэш

[English version](../../en/reliability/HTTP-REL-08.md)

`SHOULD` · `сделано`

POST, PUT, PATCH или DELETE через клиент с плагином cache, получивший 2xx, сбрасывает сохранённые ответы своего пути,
путей выше и путей ниже него, с любым query. Неудачный запрос их сохраняет.

Проверяют:

- [Unit: Store.share.change](../../../tests/Unit/Delivery/Store/Store.share.change.test.ts),
  [Store.share.change.failed](../../../tests/Unit/Delivery/Store/Store.share.change.failed.test.ts),
  [Store.path](../../../tests/Unit/Delivery/Store/Store.path.test.ts)
- [Feature: Http.cache.change](../../../tests/Feature/Http/Http.cache.change.test.ts)
