# COL-PIPE-01. Булевы значения и проверки

[English version](../../en/pipeline/COL-PIPE-01.md)

`MUST` · `сделано`

`collection(true)` возвращает `BooleanExtensions` с `and`, `or`, `xor`, `not`, `choose` и преобразованиями
`toString`, `toJson`, `toXML`, `toNumber`, `toArray`. Второй операнд `and` и `or` может быть функцией и читается,
только когда от него зависит результат. Каждый метод, который отвечает «да или нет» (`is`, `every`, `some`,
`includes`, `empty`, `equal`, `same`, `has`, `inRange`, `palindrome`, `toBoolean`), возвращает `BooleanExtensions`,
а `get()` отдаёт сырое булево. Документация предупреждает, что обёртка в `if` всегда истинна (ADR 0005).

Проверяют:

- [Обёртка булева и её функции](../../../tests/Unit/Boolean)
- [`is`](../../../tests/Unit/Pipeline/is)
- [Цепочка через collection()](../../../tests/Feature/Collection/Collection.boolean.test.ts)
