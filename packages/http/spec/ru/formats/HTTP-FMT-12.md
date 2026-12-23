# HTTP-FMT-12. `errorAs` выбирает формат тела ошибки

[English version](../../en/formats/HTTP-FMT-12.md)

`SHOULD` · `сделано`

`errorAs` у клиента или у запроса (`.errorAs(format)` или опция) выбирает по имени декодер тела ответа с ошибкой; запрос
важнее клиента, и тип `error.data` следует за форматом. Ошибки `http.sse()` и `http.ndjson()` берут `errorAs` клиента.
Тело, которое формат не может прочитать, даёт `error.data: null`, статус сохраняется. Тело ответа 2xx не меняется
([ADR 0034](../../../adr/ru/0034-error-body-format.md)).

Проверяют:

- [Unit: Http](../../../tests/Unit/Http/): `Http.send.error-as.request`, `Http.send.error-as.client`,
  `Http.send.error-as.request.over-client`, `Http.send.error-as.success`, `Http.send.error-as.undecodable`,
  `Http.send.error-as.empty`
- [Unit: FluentRequest](../../../tests/Unit/Request/FluentRequest/): `FluentRequest.errorAs.options`,
  `FluentRequest.errorAs.immutable`, `FluentRequest.errorAs.types`
- [Feature: Http.error-as.client](../../../tests/Feature/Http/Http.error-as.client.test.ts)
- [Feature: Http.ndjson.stream.error-as](../../../tests/Feature/Http/Http.ndjson.stream.error-as.test.ts)
