# HTTP-REL-02. Повторы

[English version](../../en/reliability/HTTP-REL-02.md)

`MUST` · `сделано`

`.retry(n | options)` повторяет сетевую ошибку или ответ 408, 429, 500, 502, 503, 504 только для GET, HEAD, PUT, DELETE
и OPTIONS, ожидая 300 мс с удвоением или столько, сколько говорит `Retry-After`.

Проверяют:

- [Unit: RetryPolicy](../../../tests/Unit/Delivery/RetryPolicy/)
- [Integration: Http.get.retry.retry-after](../../../tests/Integration/Http/Http.get.retry.retry-after.test.ts)
- урок [60.retry.server-error](../../../examples/60.retry.server-error/ru.md)
- урок [61.retry.retry-after](../../../examples/61.retry.retry-after/ru.md)
