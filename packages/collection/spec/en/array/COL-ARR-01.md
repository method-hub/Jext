# COL-ARR-01. Array operations

[Русская версия](../../ru/array/COL-ARR-01.md)

`MUST` · `done`

The Array wrapper offers native operations and Jext extensions. Operations that compute an array return its wrapper. Element lookups return the element or `undefined`. Checks return a `BooleanExtensions` (COL-PIPE-01). Standalone extensions return native values and preserve their input.

`same` compares corresponding positions using SameValueZero. `equal` compares nested values structurally and handles cycles. Both distinguish holes from explicit `undefined`. `zip` and `zipWith` use the longest input and supply `undefined` at missing positions.

### ArrayExtensions

| Methods | Result |
| --- | --- |
| `after`, `before`, `chunk`, `compact`, `diff`, `dissimilar`, `distinctBy`, `drop`, `dropLast`, `dropWhile`, `except`, `extract`, `filterDefined`, `intersection`, `pluck`, `repeat`, `repetitive`, `sampleSize`, `scan`, `shuffle`, `sortBy`, `take`, `takeLast`, `takeWhile`, `union`, `unique`, `unzip`, `windowed`, `zip`, `zipWith` | `ArrayExtensions` |
| `partition`, `splitAt` | [`ArrayExtensions`, `ArrayExtensions`] |
| `sum`, `avg`, `median`, `min`, `max`, `sumBy`, `avgBy` | `number` |
| `groupBy`, `keyBy`, `tally`, `tallyBy` | `Map` |
| `empty`, `equal`, `same` | `BooleanExtensions` |
| `first`, `last`, `minBy`, `maxBy`, `findMap`, `random` | `T \| undefined` |

### ArrayPrototype

| Methods | Result |
| --- | --- |
| `concat`, `slice`, `flat`, `flatMap`, `map`, `filter`, `toSorted`, `toReversed`, `toSpliced`, `with` | `ArrayExtensions` |
| `push`, `unshift`, `pop`, `shift`, `splice`, `fill`, `copyWithin`, `reverse`, `sort` | `ArrayExtensions<T>` |
| `at`, `find`, `findLast` | `T \| undefined` |
| `findIndex`, `findLastIndex`, `indexOf`, `lastIndexOf` | `number` |
| `every`, `some`, `includes` | `BooleanExtensions` |
| `entries`, `keys`, `values` | `IterableIterator` |
| `join` | `string` |
| `reduce`, `reduceRight` | Accumulator |
| `forEach` | `void` |

Empty numeric arrays produce `0` for `sum`, `avg` and `median`, `Infinity` for `min` and `-Infinity` for `max`. `minBy` and `maxBy` skip `NaN` keys and select the first item on ties. Random selection methods accept an optional generator returning values in [0, 1). `pop` and `shift`
return the wrapper of the remaining elements, not the removed element (COL-ARR-02).

Proved by:

- [Prototype operations](../../../tests/Unit/Array/ArrayPrototype)
- [Standalone extensions](../../../tests/Unit/Array/Extensions/Units)
- [Wrapper extensions](../../../tests/Unit/Array/Extensions/Facade)
