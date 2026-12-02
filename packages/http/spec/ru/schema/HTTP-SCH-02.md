# HTTP-SCH-02. Тип валидных данных выводится из схемы

[English version](../../en/schema/HTTP-SCH-02.md)

`MUST` · `сделано`

Данные, прошедшие проверку, становятся `data` в том виде, в каком их отдаёт схема, а тип выводится из схемы без `<>`.

Проверяют:

- [Unit: Http.send.schema.valid](../../../tests/Unit/Http/Http.send.schema.valid.test.ts)
- [Unit: FluentRequest.schema.types](../../../tests/Unit/Request/FluentRequest/FluentRequest.schema.types.test.ts)
