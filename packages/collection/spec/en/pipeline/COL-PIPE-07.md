# COL-PIPE-07. Validation by a schema

[Русская версия](../../ru/pipeline/COL-PIPE-07.md)

`MUST` · `done`

`validate(schema)` takes any Standard Schema v1 (Zod, Valibot, ArkType…) without depending on its library. A value
that passes goes on as the output of the schema, in the wrapper `collection()` gives it, typed by the schema. A value
that does not pass fails the chain with an error named `ValidationError` that holds the `issues` and the `value`; its
message names the first issue with its path. An asynchronous schema fails the chain with a `TypeError`, and a schema
that throws fails it with what it threw. On a failed chain the schema does not run (ADR 0008).

Proved by:

- [`validate`](../../../tests/Unit/Pipeline/validate)
- [The error message](../../../tests/Unit/Abstracts/ValidationError)
- [Parsed JSON checked by a schema](../../../tests/Feature/Collection/Collection.validate.test.ts)
