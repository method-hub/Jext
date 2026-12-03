# HTTP-REL-11. Отмена работает на любом пути

[English version](../../en/reliability/HTTP-REL-11.md)

`MUST` · `сделано`

Сигнал вызывающего кода одинаково завершает запрос на любом пути. Уже отменённый сигнал даёт ошибку, даже если есть
свежий сохранённый ответ. Вызывающий код общего запроса (dedupe), который отменяет сигнал после заголовков, пока ещё
идёт тело, получает `HttpError` с `AbortError` в `cause`, как и без dedupe; если он читал последним, общая загрузка
отменяется. Сигнал объекта `Request`, переданного в `send()`, по-прежнему отменяет его, когда у клиента есть таймаут.

Проверяют:

- [Unit: Store.share.aborted](../../../tests/Unit/Delivery/Store/Store.share.aborted.test.ts)
- [Unit: Inflight.send.abort.after-headers](../../../tests/Unit/Delivery/Inflight/),
  [Inflight.send.release](../../../tests/Unit/Delivery/Inflight/Inflight.send.release.test.ts)
- [Unit: Delivery.send.timeout.signal.request](../../../tests/Unit/Delivery/Delivery/Delivery.send.timeout.signal.request.test.ts)
- [Feature: Http.cache.aborted](../../../tests/Feature/Http/Http.cache.aborted.test.ts),
  [Http.dedupe.abort.after-headers](../../../tests/Feature/Http/Http.dedupe.abort.after-headers.test.ts),
  [Http.timeout.signal.request](../../../tests/Feature/Http/Http.timeout.signal.request.test.ts)
