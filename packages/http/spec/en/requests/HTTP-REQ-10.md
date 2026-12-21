# HTTP-REQ-10. The pages of a request

[Русская версия](../../ru/requests/HTTP-REQ-10.md)

`SHOULD` · `done`

With the plugin `@metapraxis/jext-http/paginate`, `.paginate({ next, max })` walks the pages of a request with
`for await`: the next page is the `rel="next"` link of the `Link` header or the URL `next(data, response)` returns.
Each page is `{ data, error }`; the walk ends after a page without a next one, after a page whose next one was already
read (the links form a loop), after `max` pages or after the first error ([ADR 0027](../../../adr/en/0027-auth-queue-paginate-mock-plugins.md)).

Proved by:

- [Unit: Pager.walk](../../../tests/Unit/Delivery/Pager/)
- [Unit: FluentRequest.paginate](../../../tests/Unit/Request/FluentRequest/FluentRequest.paginate.test.ts)
- [Feature: Http.paginate](../../../tests/Feature/Http/Http.paginate.test.ts), [Http.paginate.cursor](../../../tests/Feature/Http/Http.paginate.cursor.test.ts),
  [Http.paginate.error](../../../tests/Feature/Http/Http.paginate.error.test.ts), [Http.paginate.loop](../../../tests/Feature/Http/Http.paginate.loop.test.ts), [Http.paginate.missing](../../../tests/Feature/Http/Http.paginate.missing.test.ts)
- [Unit: Http.extend.use.types.paginate](../../../tests/Unit/Http/Http.extend.use.types.paginate.test.ts)
