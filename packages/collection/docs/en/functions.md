# Pure functions and copies

[Русская версия](../ru/functions.md)

The logic of every `<T>Extensions` method lives in a pure function in `src/<T>/extensions/<name>.ts`, re-exported
from `src/<T>/extensions/index.ts`. The method only passes `this.value` and wraps the result:

```ts
// src/Number/NumberExtensions.ts
public clamp(min: number, max: number): NumberExtensions {
    return new NumberExtensions(clamp(this.value, min, max));
}
```

| Folder              | Functions                                                                                          |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| `Array/extensions`  | `after`, `avg`, `avgBy`, `before`, `chunk`, `compact`, `diff`, `dissimilar`, `distinctBy`, `drop`, `dropLast`, `dropWhile`, `empty`, `equal`, `except`, `extract`, `filterDefined`, `findMap`, `first`, `groupBy`, `intersection`, `keyBy`, `last`, `max`, `maxBy`, `median`, `min`, `minBy`, `partition`, `pluck`, `random`, `repeat`, `repetitive`, `same`, `sampleSize`, `scan`, `shuffle`, `sortBy`, `splitAt`, `sum`, `sumBy`, `take`, `takeLast`, `takeWhile`, `tally`, `tallyBy`, `union`, `unique`, `unzip`, `windowed`, `zip`, `zipWith` |
| `Number/extensions` | `clamp`, `inRange`                                                                                 |
| `String/extensions` | `capitalize`, `palindrome`                                                                         |
| `Object/extensions` | `pick`, `omit`                                                                                     |
| `Set/extensions`    | `map`, `filter`                                                                                    |
| `Map/extensions`    | `mapValues`, `filter`                                                                              |

Array contracts and return types are defined by the [Array specification](../../spec/en/array/README.md).

Who copies, so that nothing is copied twice:

- The pure function returns a new value and never changes its argument (`after`, `pick`, `omit`, `map`…). The
  method passes `this.value` without copying it first.
- A native method that already returns a new value (`Array.prototype.map`, `filter`, `String.prototype.trim`) is
  wrapped as it is.
- A native method that changes the value (`Set.prototype.add`, `Map.prototype.set`) runs on `new Set(this.value)` /
  `new Map(this.value)`.
- `transform` and `up` give their callbacks the value without a copy, typed read-only (`ReadonlyValue<T>`:
  `readonly T[]`, `ReadonlySet`, `ReadonlyMap`, `Readonly<T>`), so a callback that changes it does not compile.
  Conditions, `tap` and the steps of `when` get the value or the wrapper without a copy too: they read, and wrapper
  methods copy. `pipe` and `fork` pass the value without a copy as well; `pipe` keeps its own type so that ordinary
  functions with mutable parameters plug in, and they must not change it.
- Copies are shallow: nested objects are shared between the original and the result.

Array writes in mutable mode change the wrapper's own array instead: see [Array write modes](write-modes.md).
