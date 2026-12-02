# HTTP-SCH. Validation

[Русская версия](../ru/schema.md)

How the decoded data is checked at runtime and typed by a schema.

## HTTP-SCH-01

`MUST` · `done`

`.schema(schema)` accepts any Standard Schema v1 object (Zod, Valibot, ArkType…), and the package depends on no schema
library.

Proved by:

- lesson [40.schema.zod](../../examples/40.schema.zod/en.md)
- lesson [41.schema.valibot](../../examples/41.schema.valibot/en.md)

## HTTP-SCH-02

`MUST` · `done`

Valid data becomes `data` as the schema outputs it, and its type is inferred from the schema without `<>`.

Proved by:

- [Unit: Http.send.schema.valid](../../tests/Unit/Http/Http.send.schema.valid.test.ts)
- [Unit: FluentRequest.schema.types](../../tests/Unit/Request/FluentRequest/FluentRequest.schema.types.test.ts)

## HTTP-SCH-03

`MUST` · `done`

Data with issues gives a `ValidationError` with `issues` and the decoded `value`; a schema that throws gives an
`HttpError` with the error in `cause`; an asynchronous `validate` is awaited.

Proved by:

- [Unit: Http.send.schema.issues](../../tests/Unit/Http/Http.send.schema.issues.test.ts)
- [Unit: Http.send.schema.throws](../../tests/Unit/Http/Http.send.schema.throws.test.ts)
- [Unit: Http.send.schema.async](../../tests/Unit/Http/Http.send.schema.async.test.ts)
- lesson [42.schema.mismatch](../../examples/42.schema.mismatch/en.md)

## HTTP-SCH-04

`MUST` · `done`

Validation runs after decoding, so `.as()` and `.schema()` combine; the body of an error response is not validated.

Proved by:

- [Feature: Bootstrap.as.schema](../../tests/Feature/Bootstrap/Bootstrap.as.schema.test.ts)
- [Unit: Http.send.schema.error-status](../../tests/Unit/Http/Http.send.schema.error-status.test.ts)
