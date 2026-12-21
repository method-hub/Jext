# HTTP-RES-02. Статус ошибки даёт `HttpError`

[English version](../../en/results/HTTP-RES-02.md)

`MUST` · `сделано`

Ответ со статусом вне 2xx даёт `HttpError` со `status`, сообщением `"<status> <statusText>"`, `response` и телом ошибки,
декодированным по тем же правилам, в `data` (`null`, если декодировать нельзя); его тип задаёт второй дженерик.

Проверяют:

- [Unit: Http.send.error.status](../../../tests/Unit/Http/Http.send.error.status.test.ts)
- [Unit: Http.send.error.body](../../../tests/Unit/Http/Http.send.error.body.test.ts)
- [Unit: Http.send.error.body.undecodable](../../../tests/Unit/Http/Http.send.error.body.undecodable.test.ts)
- урок [20.error.not-found](../../../examples/20.error.not-found/ru.md)
- урок [21.error.server](../../../examples/21.error.server/ru.md)
