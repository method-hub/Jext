# HTTP-SCH-04. Проверка идёт после декодирования

[English version](../../en/schema/HTTP-SCH-04.md)

`MUST` · `сделано`

Проверка идёт после декодирования, так что `.as()` и `.schema()` сочетаются; тело ответа с ошибкой не проверяется.

Проверяют:

- [Feature: Bootstrap.as.schema](../../../tests/Feature/Bootstrap/Bootstrap.as.schema.test.ts)
- [Unit: Http.send.schema.error-status](../../../tests/Unit/Http/Http.send.schema.error-status.test.ts)
