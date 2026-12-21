# HTTP-SCH-03. Ошибки схемы дают `ValidationError`

[English version](../../en/schema/HTTP-SCH-03.md)

`MUST` · `сделано`

Данные с ошибками дают `ValidationError` с `issues` и декодированным `value`; схема, которая бросает исключение, даёт
`HttpError` с ошибкой в `cause`; асинхронный `validate` ожидается.

Проверяют:

- [Unit: Validator.check.issues](../../../tests/Unit/Delivery/Validator/Validator.check.issues.test.ts)
- [Unit: Validator.check.throws](../../../tests/Unit/Delivery/Validator/Validator.check.throws.test.ts)
- [Unit: Validator.check.async](../../../tests/Unit/Delivery/Validator/Validator.check.async.test.ts)
- урок [42.schema.mismatch](../../../examples/42.schema.mismatch/ru.md)
