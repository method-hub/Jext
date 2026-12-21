# HTTP-RES-08. An error turns into JSON

[Русская версия](../../ru/results/HTTP-RES-08.md)

`SHOULD` · `done`

`JSON.stringify(error)` of an `HttpError` gives `{ name, message, status, url, data }` (`url` and `data` are `null`
without a response); a `ValidationError` adds `issues` and `value`.

Proved by:

- [Unit: HttpError.toJSON.response](../../../tests/Unit/Error/HttpError/HttpError.toJSON.response.test.ts)
- [Unit: HttpError.toJSON.no-response](../../../tests/Unit/Error/HttpError/HttpError.toJSON.no-response.test.ts)
- [Unit: ValidationError.toJSON](../../../tests/Unit/Error/ValidationError/ValidationError.toJSON.test.ts)
- [Feature: Http.error.json](../../../tests/Feature/Http/Http.error.json.test.ts)
