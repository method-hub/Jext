# HTTP-REL. Таймауты, повторы, отмена, объединение

[English version](../en/reliability.md)

То, что не даёт запросу зависнуть, переживает временные сбои и убирает лишние запросы.

## HTTP-REL-01

`MUST` · `сделано`

`.timeout(ms)` ограничивает каждую попытку; таймаут даёт `HttpError` со статусом `0` и сообщением `The request timed out
after N ms`; `0` выключает таймаут клиента.

Проверяют:

- [Unit: Http.send.timeout](../../tests/Unit/Http/Http.send.timeout.test.ts)
- [Unit: Http.extend.timeout.off](../../tests/Unit/Http/Http.extend.timeout.off.test.ts)
- [Integration: Http.get.timeout](../../tests/Integration/Http/Http.get.timeout.test.ts)
- урок [23.error.timeout](../../examples/23.error.timeout/ru.md)

## HTTP-REL-02

`MUST` · `сделано`

`.retry(n | options)` повторяет сетевую ошибку или ответ 408, 429, 500, 502, 503, 504 только для GET, HEAD, PUT, DELETE
и OPTIONS, ожидая 300 мс с удвоением или столько, сколько говорит `Retry-After`.

Проверяют:

- [Unit: RetryPolicy](../../tests/Unit/Delivery/RetryPolicy/)
- [Integration: Http.get.retry.retry-after](../../tests/Integration/Http/Http.get.retry.retry-after.test.ts)
- урок [60.retry.server-error](../../examples/60.retry.server-error/ru.md)
- урок [61.retry.retry-after](../../examples/61.retry.retry-after/ru.md)

## HTTP-REL-03

`MUST` · `сделано`

POST никогда не повторяется, если вызывающий не добавил его в `methods`; таймаут и отмена никогда не повторяются.

Проверяют:

- [Feature: Bootstrap.retry.post](../../tests/Feature/Bootstrap/Bootstrap.retry.post.test.ts)
- [Unit: Http.send.retry.exhausted](../../tests/Unit/Http/Http.send.retry.exhausted.test.ts)

## HTTP-REL-04

`MUST` · `сделано`

Сигнал вызывающего отменяет запрос, его повторы и паузы между ними, и запрос завершается со статусом `0`.

Проверяют:

- [Unit: Http.send.aborted](../../tests/Unit/Http/Http.send.aborted.test.ts)
- [Integration: Http.get.aborted](../../tests/Integration/Http/Http.get.aborted.test.ts)
- урок [62.abort.signal](../../examples/62.abort.signal/ru.md)

## HTTP-REL-05

`MUST` · `сделано`

С `dedupe` одинаковые GET и HEAD в полёте делят один сетевой запрос; каждый вызывающий получает свою копию ответа, а
общий запрос отменяется, только когда ждать перестали все. Это не кэш.

Проверяют:

- [Unit: Http.get.dedupe](../../tests/Unit/Http/Http.get.dedupe.test.ts)
- [Unit: Http.get.dedupe.aborted](../../tests/Unit/Http/Http.get.dedupe.aborted.test.ts)
- [Unit: Inflight](../../tests/Unit/Delivery/Inflight/)
- урок [63.dedupe.parallel](../../examples/63.dedupe.parallel/ru.md)

## HTTP-REL-06

`SHOULD` · `в плане`

`dedupe` даёт плагин `@metapraxis/jext-http/dedupe`.
