# HTTP-RES. Результат и ошибки

[English version](../en/results.md)

Чем завершается запрос. Исключения не бросаются: любой исход — это значение.

## HTTP-RES-01

`MUST` · `сделано`

Каждый запрос и `send()` завершаются значением `{ data, error }` и никогда не отклоняются.

Проверяют:

- [Unit: Http.send.result](../../tests/Unit/Http/Http.send.result.test.ts)
- [Unit: Http.get.result](../../tests/Unit/Http/Http.get.result.test.ts)

## HTTP-RES-02

`MUST` · `сделано`

Ответ со статусом вне 2xx даёт `HttpError` со `status`, сообщением `"<status> <statusText>"`, `response` и телом ошибки,
декодированным по тем же правилам, в `data` (`null`, если декодировать нельзя); его тип задаёт второй дженерик.

Проверяют:

- [Unit: Http.send.error.status](../../tests/Unit/Http/Http.send.error.status.test.ts)
- [Unit: Http.send.error.body](../../tests/Unit/Http/Http.send.error.body.test.ts)
- [Unit: Http.send.error.body.undecodable](../../tests/Unit/Http/Http.send.error.body.undecodable.test.ts)
- урок [20.error.not-found](../../examples/20.error.not-found/ru.md)
- урок [21.error.server](../../examples/21.error.server/ru.md)

## HTTP-RES-03

`MUST` · `сделано`

Запрос без ответа (сеть, CORS, отмена, таймаут) даёт `HttpError` со `status` `0`, `response` `null` и причиной в
`cause`.

Проверяют:

- [Unit: Http.send.network-error](../../tests/Unit/Http/Http.send.network-error.test.ts)
- [Integration: Http.send.server-unreachable](../../tests/Integration/Http/Http.send.server-unreachable.test.ts)
- урок [22.error.network](../../examples/22.error.network/ru.md)

## HTTP-RES-04

`MUST` · `сделано`

Тело 2xx, которое нельзя прочитать или декодировать, даёт `HttpError` со статусом ответа и ошибкой в `cause`.

Проверяют:

- [Unit: Http.send.decode-error](../../tests/Unit/Http/Http.send.decode-error.test.ts)
- [Integration: Http.send.invalid-json](../../tests/Integration/Http/Http.send.invalid-json.test.ts)
- урок [24.error.invalid-json](../../examples/24.error.invalid-json/ru.md)

## HTTP-RES-05

`MUST` · `сделано`

`HttpError` расширяет `Error` и называется `HttpError`; `ValidationError` расширяет `HttpError`.

Проверяют:

- [Unit: HttpError](../../tests/Unit/Error/HttpError/)
- [Unit: ValidationError](../../tests/Unit/Error/ValidationError/)
