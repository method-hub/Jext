# HTTP-SCH-05. Validation is a plugin

[Русская версия](../../ru/schema/HTTP-SCH-05.md)

`MUST` · `done`

`.schema()` and the `schema` option come with the schema plugin, `http.extend({ use: [schema] })`, so an app that does
not validate does not download the code. Without the plugin TypeScript has no `.schema()` and gives the option the type
`never`, and a JavaScript caller that passes `schema` gets `HttpError('No plugin adds "schema": …')` in `error`.

Proved by:

- [Unit: Http.extend.use.types.schema](../../../tests/Unit/Http/Http.extend.use.types.schema.test.ts)
- [Unit: Http.send.schema.plugin](../../../tests/Unit/Http/Http.send.schema.plugin.test.ts)
- [Unit: Http.send.schema.missing](../../../tests/Unit/Http/Http.send.schema.missing.test.ts)
- [Unit: Kit.check.plugin](../../../tests/Unit/Root/Kit/Kit.check.plugin.test.ts)
- [Unit: Kit.check.missing](../../../tests/Unit/Root/Kit/Kit.check.missing.test.ts)
- [Feature: Http.core.schema](../../../tests/Feature/Http/Http.core.schema.test.ts)
- lesson [40.schema.zod](../../../examples/40.schema.zod/en.md)
