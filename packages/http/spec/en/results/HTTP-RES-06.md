# HTTP-RES-06. A successful result carries the response

[Русская версия](../../ru/results/HTTP-RES-06.md)

`MUST` · `done`

A 2xx result is `{ data, error: null, response }`: the `Response` gives the status and the headers (`ETag`, `Location`,
`X-Total-Count`), its body already read into `data`. An error result has no `response`; the response, when there was
one, is `error.response`.

Proved by:

- [Feature: Http.response](../../../tests/Feature/Http/Http.response.test.ts)
- [Feature: Http.response.error](../../../tests/Feature/Http/Http.response.error.test.ts)
- [Unit: Http.response.types](../../../tests/Unit/Http/Http.response.types.test.ts)
- lesson [07.get.total](../../../examples/07.get.total/en.md)
