# HTTP-REQ-10. Страницы запроса

[English version](../../en/requests/HTTP-REQ-10.md)

`SHOULD` · `сделано`

С плагином `@metapraxis/jext-http/paginate` метод `.paginate({ next, max })` обходит страницы запроса через
`for await`: следующая страница это ссылка `rel="next"` из заголовка `Link` или URL, который вернул
`next(data, response)`. Каждая страница это `{ data, error }`; обход заканчивается на странице без следующей, на
странице, чья следующая уже прочитана (ссылки идут по кругу), после `max` страниц или после первой ошибки ([ADR 0027](../../../adr/ru/0027-auth-queue-paginate-mock-plugins.md)).

Проверяют:

- [Unit: Pager.walk](../../../tests/Unit/Delivery/Pager/)
- [Unit: FluentRequest.paginate](../../../tests/Unit/Request/FluentRequest/FluentRequest.paginate.test.ts)
- [Feature: Http.paginate](../../../tests/Feature/Http/Http.paginate.test.ts), [Http.paginate.cursor](../../../tests/Feature/Http/Http.paginate.cursor.test.ts),
  [Http.paginate.error](../../../tests/Feature/Http/Http.paginate.error.test.ts), [Http.paginate.loop](../../../tests/Feature/Http/Http.paginate.loop.test.ts), [Http.paginate.missing](../../../tests/Feature/Http/Http.paginate.missing.test.ts)
- [Unit: Http.extend.use.types.paginate](../../../tests/Unit/Http/Http.extend.use.types.paginate.test.ts)
