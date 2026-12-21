# HTTP-SCH-02. Тип валидных данных выводится из схемы

[English version](../../en/schema/HTTP-SCH-02.md)

`MUST` · `сделано`

Данные, прошедшие проверку, становятся `data` в том виде, в каком их отдаёт схема, а тип выводится из схемы без `<>`.

Проверяют:

- [Unit: Validator.check.valid](../../../tests/Unit/Delivery/Validator/Validator.check.valid.test.ts)
- [Unit: FluentRequest.schema.types](../../../tests/Unit/Request/FluentRequest/FluentRequest.schema.types.test.ts)
