# HTTP-RES-06. Успешный результат несёт ответ

[English version](../../en/results/HTTP-RES-06.md)

`MUST` · `сделано`

Результат 2xx это `{ data, error: null, response }`: `Response` даёт статус и заголовки (`ETag`, `Location`,
`X-Total-Count`), а его тело уже прочитано в `data`. У результата с ошибкой `response` нет; ответ, если он был, лежит
в `error.response`.

Проверяют:

- [Feature: Http.response](../../../tests/Feature/Http/Http.response.test.ts)
- [Feature: Http.response.error](../../../tests/Feature/Http/Http.response.error.test.ts)
- [Unit: Http.response.types](../../../tests/Unit/Http/Http.response.types.test.ts)
- урок [07.get.total](../../../examples/07.get.total/ru.md)
