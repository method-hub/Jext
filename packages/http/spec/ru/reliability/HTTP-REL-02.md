# HTTP-REL-02. Повторы

[English version](../../en/reliability/HTTP-REL-02.md)

`MUST` · `сделано`

`.retry(n | options)` повторяет сетевую ошибку или ответ 408, 429, 500, 502, 503, 504 только для GET, HEAD, PUT, DELETE
и OPTIONS, ожидая 300 мс с удвоением или столько, сколько говорит `Retry-After`. Паузу длиннее, чем держит таймер
(около 24,8 дня), не ждут, и попытка не повторяется. Объект `Request` клонируется на каждую попытку, поэтому повтор
отправляет его тело ещё раз ([ADR 0023](../../../adr/ru/0023-timeouts-retries-requests.md)).

Проверяют:

- [Unit: RetryPolicy](../../../tests/Unit/Delivery/RetryPolicy/)
- [Integration: Http.get.retry.retry-after](../../../tests/Integration/Http/Http.get.retry.retry-after.test.ts)
- [Unit: Delivery.send.retry.request-body](../../../tests/Unit/Delivery/Delivery/Delivery.send.retry.request-body.test.ts)
- [Feature: Http.retry.request](../../../tests/Feature/Http/Http.retry.request.test.ts),
  [Http.retry.retry-after.too-long](../../../tests/Feature/Http/Http.retry.retry-after.too-long.test.ts)
- урок [60.retry.server-error](../../../examples/60.retry.server-error/ru.md)
- урок [61.retry.retry-after](../../../examples/61.retry.retry-after/ru.md)
