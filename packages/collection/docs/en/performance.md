# Performance tests

[Русская версия](../ru/performance.md)

`tests/Performance/*.perf.test.ts` race jext against the flagship FP libraries, installed as devDependencies of the
package: `lodash`, `es-toolkit`, `remeda` and `ramda`. The rules are in
[ADR 0010](../../adr/en/0010-performance-contract.md) and the requirement in
[COL-PERF-01](../../spec/en/performance/COL-PERF-01.md). Run them with `npm run tests:performance`: files run one at
a time, a race fails when jext is slower, and CI never runs them.

## What is measured

One file per method, named after the layer that holds it: `ArrayExtensions.chunk.perf.test.ts` for a jext method,
`ArrayPrototype.map.perf.test.ts` for a wrapper over a native method, `ArrayExtensions.chain.*` for a chain of several
steps. The same for `NumberExtensions`, `StringExtensions`, `StringPrototype`, `ObjectExtensions` and
`ObjectPrototype`. Each file runs at 10, 1 000 and 100 000 items (keys, calls).

A method that no library has (`shuffle`, `sampleSize`, `scan`, `findMap`, `after`, `before`, `splice`, `fill`,
`copyWithin`, the iterators…) has no file.

## Two races in a file

```mermaid
flowchart LR
    T[race title, forms] --> C{same result?}
    C -- no --> F1[test fails: toEqual]
    C -- yes --> FN[functions: jext function against bare library functions]
    C -- yes --> WR["wrappers: jext wrapper against _(), remeda pipe, ramda pipe"]
    FN --> L["lags: best competitor faster than jext / 0.9"]
    WR --> L
    L --> E[expect lags toEqual empty]
```

- `functions`: `chunk(array, 3)` against `lodash.chunk`, `toolkit.chunk`, `remeda.chunk`, `ramda.splitEvery`.
- `wrappers`: `ArrayExtensions.of(array).chunk(3).get()` against `lodash(array).chunk(3).value()`,
  `remeda.pipe(array, remeda.chunk(3))`, `ramda.pipe(ramda.splitEvery(3))(array)`. es-toolkit has no wrapper and
  is not in this race.
- A native method has no jext function, so its file has only `wrappers`, with the native call as a reference row.
- A write (`push`, `sort`, `reverse`…) races on the mutable wrapper (`mutable()`): the mode made for writes. The
  immutable wrapper is a reference row.

A row named `native…` or `jext …` (with a space, such as `jext immutable`) is shown for reference and never fails
the race; `jext` is measured; every other row is a competitor.

The shared runner `tests/Performance/support/race.ts` checks that every row returns the same value (an optional
`normalize`, for example a `Map` into an object, makes different result types comparable), runs each form in
tinybench 2.9 and returns the lags: a line for each form where the best competitor makes more than
`ops/sec of jext / 0.9`, such as `functions: toolkit is 4.31× faster (1,384,130 against 311,733 ops/sec)`. The
test expects no lags.

## Reading the table

| Column              | Meaning                                                                                  |
| ------------------- | ---------------------------------------------------------------------------------------- |
| `Task Name`         | The row: `jext`, a competitor or a reference row                                         |
| `ops/sec`           | Calls per second, higher is faster; the race compares this column                        |
| `Average Time (ns)` | One call in nanoseconds, `1e9 / ops/sec`                                                 |
| `Margin`            | The spread of the measurement; above ±5% the run is noisy, run the file again            |
| `Samples`           | How many calls were measured in the 250 ms of the race                                   |

Small sizes show the cost of the wrapper itself, large sizes show who copies less.

## Why some methods look the way they do

`omit` builds a new object instead of deleting keys from a copy, because `delete` switches a V8 object to a slower
dictionary mode, and `clamp` uses plain comparisons, because `Math.min(Math.max())` measured several times slower.
`chunk` copies every chunk in a plain loop: `Array.from` with `slice` for each chunk was up to five times slower than
lodash on small chunks.
