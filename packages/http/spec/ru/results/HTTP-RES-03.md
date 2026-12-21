# HTTP-RES-03. Без ответа — статус 0

[English version](../../en/results/HTTP-RES-03.md)

`MUST` · `сделано`

Запрос без ответа (сеть, CORS, отмена, таймаут) даёт `HttpError` со `status` `0`, `response` `null` и причиной в
`cause`.

Проверяют:

- [Unit: Http.send.network-error](../../../tests/Unit/Http/Http.send.network-error.test.ts)
- [Integration: Http.send.server-unreachable](../../../tests/Integration/Http/Http.send.server-unreachable.test.ts)
- урок [22.error.network](../../../examples/22.error.network/ru.md)
