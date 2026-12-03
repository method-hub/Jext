# HTTP-SCH-05. Проверка данных — плагин

[English version](../../en/schema/HTTP-SCH-05.md)

`MUST` · `сделано`

`.schema()` и опцию `schema` даёт плагин schema, `http.extend({ use: [schema] })`, поэтому приложение, которое не
проверяет данные, не скачивает этот код. Без плагина в TypeScript нет `.schema()`, а опция получает тип `never`;
вызывающий из JavaScript, который передал `schema`, получает в `error` `HttpError('No plugin adds "schema": …')`.

Проверяют:

- [Unit: Http.extend.use.types.schema](../../../tests/Unit/Http/Http.extend.use.types.schema.test.ts)
- [Unit: Http.send.schema.plugin](../../../tests/Unit/Http/Http.send.schema.plugin.test.ts)
- [Unit: Http.send.schema.missing](../../../tests/Unit/Http/Http.send.schema.missing.test.ts)
- [Unit: Kit.check.plugin](../../../tests/Unit/Root/Kit/Kit.check.plugin.test.ts)
- [Unit: Kit.check.missing](../../../tests/Unit/Root/Kit/Kit.check.missing.test.ts)
- [Feature: Http.core.schema](../../../tests/Feature/Http/Http.core.schema.test.ts)
- урок [40.schema.zod](../../../examples/40.schema.zod/ru.md)
