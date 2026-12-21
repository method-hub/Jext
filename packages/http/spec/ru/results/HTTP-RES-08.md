# HTTP-RES-08. Ошибка превращается в JSON

[English version](../../en/results/HTTP-RES-08.md)

`SHOULD` · `сделано`

`JSON.stringify(error)` для `HttpError` даёт `{ name, message, status, url, data }` (`url` и `data` равны `null`
без ответа); `ValidationError` добавляет `issues` и `value`.

Проверяют:

- [Unit: HttpError.toJSON.response](../../../tests/Unit/Error/HttpError/HttpError.toJSON.response.test.ts)
- [Unit: HttpError.toJSON.no-response](../../../tests/Unit/Error/HttpError/HttpError.toJSON.no-response.test.ts)
- [Unit: ValidationError.toJSON](../../../tests/Unit/Error/ValidationError/ValidationError.toJSON.test.ts)
- [Feature: Http.error.json](../../../tests/Feature/Http/Http.error.json.test.ts)
