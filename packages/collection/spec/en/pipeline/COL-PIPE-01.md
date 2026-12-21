# COL-PIPE-01. Booleans and checks

[Русская версия](../../ru/pipeline/COL-PIPE-01.md)

`MUST` · `done`

`collection(true)` returns a `BooleanExtensions` with `and`, `or`, `xor`, `not`, `choose` and the conversions
`toString`, `toJson`, `toXML`, `toNumber`, `toArray`. The second operand of `and` and `or` may be a function, read only
when the result depends on it. Every method that answers a yes/no question (`is`, `every`, `some`, `includes`,
`empty`, `equal`, `same`, `has`, `inRange`, `palindrome`, `toBoolean`) returns a `BooleanExtensions`, and `get()`
returns the raw boolean. The docs warn that a wrapper is always truthy in `if` (ADR 0005).

Proved by:

- [Boolean wrapper and its functions](../../../tests/Unit/Boolean)
- [`is`](../../../tests/Unit/Pipeline/is)
- [A chain through collection()](../../../tests/Feature/Collection/Collection.boolean.test.ts)
