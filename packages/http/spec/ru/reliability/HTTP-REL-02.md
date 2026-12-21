# HTTP-REL-02. Повторы

[English version](../../en/reliability/HTTP-REL-02.md)

`MUST` · `сделано`

`.retry(n | options)` (плагин retry, HTTP-REL-14) повторяет сетевую ошибку или ответ 408, 429, 500, 502, 503, 504 только для GET, HEAD, PUT, DELETE
и OPTIONS, ожидая 300 мс с удвоением или столько, сколько говорит `Retry-After`. `Retry-After` дольше 60 секунд не ждут: попытка
не повторяется, и её ответ сразу становится результатом ([ADR 0032](../../../adr/ru/0032-retry-after-ceiling.md));
паузу от удвоения длиннее, чем держит таймер (около 24,8 дня), тоже не ждут. Объект `Request` клонируется на каждую попытку, поэтому повтор
отправляет его тело ещё раз ([ADR 0023](../../../adr/ru/0023-timeouts-retries-requests.md)). Отрицательный `Retry-After`
некорректен, и берётся пауза по умолчанию. Запрос с телом `ReadableStream` не повторяется: поток нельзя прочитать
дважды, поэтому результат это первый ответ. Запрос, который отменил вызывающий, не повторяется, какой бы ни была
причина отмены (в том числе строка).

Проверяют:

- [Unit: RetryPolicy](../../../tests/Unit/Delivery/RetryPolicy/)
- [Integration: Http.get.retry.retry-after](../../../tests/Integration/Http/Http.get.retry.retry-after.test.ts)
- [Unit: Retrying.send.request-body](../../../tests/Unit/Delivery/Retrying/Retrying.send.request-body.test.ts)
- [Feature: Http.retry.request](../../../tests/Feature/Http/Http.retry.request.test.ts),
  [Http.retry.retry-after.too-long](../../../tests/Feature/Http/Http.retry.retry-after.too-long.test.ts),
  [Http.retry.retry-after.day](../../../tests/Feature/Http/Http.retry.retry-after.day.test.ts),
  [Http.retry.post.stream](../../../tests/Feature/Http/Http.retry.post.stream.test.ts),
  [Http.retry.abort.reason](../../../tests/Feature/Http/Http.retry.abort.reason.test.ts)
- урок [60.retry.server-error](../../../examples/60.retry.server-error/ru.md)
- урок [61.retry.retry-after](../../../examples/61.retry.retry-after/ru.md)
