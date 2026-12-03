# HTTP-CLI-08. Запросы не уходят с origin `baseUrl`

[English version](../../en/client/HTTP-CLI-08.md)

`SHOULD` · `сделано`

С плагином same-origin и `sameOrigin: true` абсолютный URL, который ведёт на другой origin, чем у `baseUrl` (или у
страницы, когда база относительная или её нет), даёт `HttpError` со статусом `0`, и ничего не отправляется; объект
`Request`, переданный в `send()`, тоже проверяется. Абсолютный URL на origin `baseUrl` и любой относительный URL
отправляются как обычно. Без плагина у опции тип `never`, а сама она даёт `HttpError` с именем плагина.

Проверяют:

- [Unit: SameOrigin](../../../tests/Unit/Request/SameOrigin/)
- [Unit: Kit.guard](../../../tests/Unit/Root/Kit/Kit.guard.plugin.test.ts),
  [Kit.guard.missing](../../../tests/Unit/Root/Kit/Kit.guard.missing.test.ts)
- [Unit: Http.extend.use.types.same-origin](../../../tests/Unit/Http/Http.extend.use.types.same-origin.test.ts)
- [Feature: Http.same-origin](../../../tests/Feature/Http/Http.same-origin.test.ts),
  [Http.same-origin.same](../../../tests/Feature/Http/Http.same-origin.same.test.ts),
  [Http.same-origin.request](../../../tests/Feature/Http/Http.same-origin.request.test.ts),
  [Http.same-origin.missing](../../../tests/Feature/Http/Http.same-origin.missing.test.ts)
