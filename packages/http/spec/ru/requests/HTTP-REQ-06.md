# HTTP-REQ-06. Параметры запроса

[English version](../../en/requests/HTTP-REQ-06.md)

`MUST` · `сделано`

`query()` кодирует значения, пропускает `null` и `undefined`, повторяет ключ для массива и сохраняет параметры и
`#fragment`, которые уже есть в URL; `&` в конце пути без `?` относится к пути, поэтому запрос начинается с `?`.

Проверяют:

- [Unit: QueryString](../../../tests/Unit/Request/QueryString/)
- [Feature: Http.get.query.trailing.path](../../../tests/Feature/Http/Http.get.query.trailing.path.test.ts)
- урок [02.get.query](../../../examples/02.get.query/ru.md)
