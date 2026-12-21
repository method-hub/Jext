# HTTP-SCH-02. Valid data is typed by the schema

[Русская версия](../../ru/schema/HTTP-SCH-02.md)

`MUST` · `done`

Valid data becomes `data` as the schema outputs it, and its type is inferred from the schema without `<>`.

Proved by:

- [Unit: Validator.check.valid](../../../tests/Unit/Delivery/Validator/Validator.check.valid.test.ts)
- [Unit: FluentRequest.schema.types](../../../tests/Unit/Request/FluentRequest/FluentRequest.schema.types.test.ts)
