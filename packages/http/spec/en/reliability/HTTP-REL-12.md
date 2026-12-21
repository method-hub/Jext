# HTTP-REL-12. A change drops the cache however it is sent

[Русская версия](../../ru/reliability/HTTP-REL-12.md)

`SHOULD` · `done`

A POST, PUT, PATCH or DELETE drops the stored responses of HTTP-REL-08 when it is sent as a `Request` object or with a
progress listener too. In a browser a relative stored URL and the absolute URL of a change meet: both are resolved
against the page. A GET sent before a change, or before `clearCache()`, that answers after it still answers its caller,
but its response is not stored.

Proved by:

- [Unit: Store.share.change.request](../../../tests/Unit/Delivery/Store/Store.share.change.request.test.ts),
  [Store.share.change.progress](../../../tests/Unit/Delivery/Store/Store.share.change.progress.test.ts),
  [Store.share.change.race](../../../tests/Unit/Delivery/Store/Store.share.change.race.test.ts),
  [Store.path.page](../../../tests/Unit/Delivery/Store/Store.path.page.test.ts)
- [Feature: Http.cache.change.request](../../../tests/Feature/Http/Http.cache.change.request.test.ts),
  [Http.cache.change.race](../../../tests/Feature/Http/Http.cache.change.race.test.ts)
