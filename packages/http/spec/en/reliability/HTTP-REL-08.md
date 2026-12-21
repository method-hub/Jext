# HTTP-REL-08. A request that changes data drops the cache

[Русская версия](../../ru/reliability/HTTP-REL-08.md)

`SHOULD` · `done`

A POST, PUT, PATCH or DELETE through a client with the cache plugin that gets a 2xx drops the stored responses of its
path, of the paths above it and of the paths below it, whatever their query. A request that fails keeps them.

Proved by:

- [Unit: Store.share.change](../../../tests/Unit/Delivery/Store/Store.share.change.test.ts),
  [Store.share.change.failed](../../../tests/Unit/Delivery/Store/Store.share.change.failed.test.ts),
  [Store.path](../../../tests/Unit/Delivery/Store/Store.path.test.ts)
- [Feature: Http.cache.change](../../../tests/Feature/Http/Http.cache.change.test.ts)
