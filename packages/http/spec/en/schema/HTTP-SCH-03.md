# HTTP-SCH-03. Issues give `ValidationError`

[Русская версия](../../ru/schema/HTTP-SCH-03.md)

`MUST` · `done`

Data with issues gives a `ValidationError` with `issues` and the decoded `value`; a schema that throws gives an
`HttpError` with the error in `cause`; an asynchronous `validate` is awaited.

Proved by:

- [Unit: Http.send.schema.issues](../../../tests/Unit/Http/Http.send.schema.issues.test.ts)
- [Unit: Http.send.schema.throws](../../../tests/Unit/Http/Http.send.schema.throws.test.ts)
- [Unit: Http.send.schema.async](../../../tests/Unit/Http/Http.send.schema.async.test.ts)
- lesson [42.schema.mismatch](../../../examples/42.schema.mismatch/en.md)
