# HTTP-RES-05. Error classes

[Русская версия](../../ru/results/HTTP-RES-05.md)

`MUST` · `done`

`HttpError` extends `Error` with the name `HttpError`; `ValidationError` extends `HttpError`.

Proved by:

- [Unit: HttpError](../../../tests/Unit/Error/HttpError/)
- [Unit: ValidationError](../../../tests/Unit/Error/ValidationError/)
