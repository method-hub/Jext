# HTTP-SCH-04. Validation runs after decoding

[Русская версия](../../ru/schema/HTTP-SCH-04.md)

`MUST` · `done`

Validation runs after decoding, so `.as()` and `.schema()` combine; the body of an error response is not validated.

Proved by:

- [Feature: Bootstrap.as.schema](../../../tests/Feature/Bootstrap/Bootstrap.as.schema.test.ts)
- [Unit: Http.send.schema.error-status](../../../tests/Unit/Http/Http.send.schema.error-status.test.ts)
