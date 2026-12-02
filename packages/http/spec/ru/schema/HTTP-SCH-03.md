# HTTP-SCH-03. Ошибки схемы дают `ValidationError`

[English version](../../en/schema/HTTP-SCH-03.md)

`MUST` · `сделано`

Данные с ошибками дают `ValidationError` с `issues` и декодированным `value`; схема, которая бросает исключение, даёт
`HttpError` с ошибкой в `cause`; асинхронный `validate` ожидается.

Проверяют:

- [Unit: Http.send.schema.issues](../../../tests/Unit/Http/Http.send.schema.issues.test.ts)
- [Unit: Http.send.schema.throws](../../../tests/Unit/Http/Http.send.schema.throws.test.ts)
- [Unit: Http.send.schema.async](../../../tests/Unit/Http/Http.send.schema.async.test.ts)
- урок [42.schema.mismatch](../../../examples/42.schema.mismatch/ru.md)
