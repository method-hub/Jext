# HTTP-SCH-03. Issues give `ValidationError`

[Русская версия](../../ru/schema/HTTP-SCH-03.md)

`MUST` · `done`

Data with issues gives a `ValidationError` with `issues` and the decoded `value`; a schema that throws gives an
`HttpError` with the error in `cause`; an asynchronous `validate` is awaited.

Proved by:

- [Unit: Validator.check.issues](../../../tests/Unit/Delivery/Validator/Validator.check.issues.test.ts)
- [Unit: Validator.check.throws](../../../tests/Unit/Delivery/Validator/Validator.check.throws.test.ts)
- [Unit: Validator.check.async](../../../tests/Unit/Delivery/Validator/Validator.check.async.test.ts)
- lesson [42.schema.mismatch](../../../examples/42.schema.mismatch/en.md)
