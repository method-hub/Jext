# COL-ARR-03. Lazy chains

[Русская версия](../../ru/array/COL-ARR-03.md)

`MUST` · `done`

`lazy()` returns a lazy chain over the array without copying it. Its `map`, `filter`, `take`, `drop`, `takeWhile` and
`dropWhile` run nothing until the result is read by `get`, `first`, `find`, `toArray`, `toJSON` or the iterator; then
they run in one pass, element by element, and `take` and `takeWhile` stop reading the array as soon as no later
element can reach the result. Callbacks receive only the element. A step returns a new lazy chain and leaves the old
one as it was. `toArray()` returns an array wrapper in the write mode of the chain, or a failed chain when a callback
threw; `get`, `first` and `find` throw it (ADR 0008).

Proved by:

- [The lazy steps](../../../tests/Unit/Array/ArrayLazy)
- [`lazy()` on a wrapper](../../../tests/Unit/Array/ArrayPipeline)
- [A long array read partly](../../../tests/Feature/Collection/Collection.lazy.test.ts)
