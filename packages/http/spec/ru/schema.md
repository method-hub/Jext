# HTTP-SCH. Проверка данных

[English version](../en/schema.md)

Как декодированные данные проверяются во время выполнения и получают тип из схемы.

## HTTP-SCH-01

`MUST` · `сделано`

`.schema(schema)` принимает любой объект Standard Schema v1 (Zod, Valibot, ArkType…), и пакет не зависит ни от одной
библиотеки схем.

Проверяют:

- урок [40.schema.zod](../../examples/40.schema.zod/ru.md)
- урок [41.schema.valibot](../../examples/41.schema.valibot/ru.md)

## HTTP-SCH-02

`MUST` · `сделано`

Данные, прошедшие проверку, становятся `data` в том виде, в каком их отдаёт схема, а тип выводится из схемы без `<>`.

Проверяют:

- [Unit: Http.send.schema.valid](../../tests/Unit/Http/Http.send.schema.valid.test.ts)
- [Unit: FluentRequest.schema.types](../../tests/Unit/Request/FluentRequest/FluentRequest.schema.types.test.ts)

## HTTP-SCH-03

`MUST` · `сделано`

Данные с ошибками дают `ValidationError` с `issues` и декодированным `value`; схема, которая бросает исключение, даёт
`HttpError` с ошибкой в `cause`; асинхронный `validate` ожидается.

Проверяют:

- [Unit: Http.send.schema.issues](../../tests/Unit/Http/Http.send.schema.issues.test.ts)
- [Unit: Http.send.schema.throws](../../tests/Unit/Http/Http.send.schema.throws.test.ts)
- [Unit: Http.send.schema.async](../../tests/Unit/Http/Http.send.schema.async.test.ts)
- урок [42.schema.mismatch](../../examples/42.schema.mismatch/ru.md)

## HTTP-SCH-04

`MUST` · `сделано`

Проверка идёт после декодирования, так что `.as()` и `.schema()` сочетаются; тело ответа с ошибкой не проверяется.

Проверяют:

- [Feature: Bootstrap.as.schema](../../tests/Feature/Bootstrap/Bootstrap.as.schema.test.ts)
- [Unit: Http.send.schema.error-status](../../tests/Unit/Http/Http.send.schema.error-status.test.ts)
