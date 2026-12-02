# Performance tests

[Русская версия](../ru/performance.md)

`tests/Performance/*.perf.test.ts` compare jext with the flagship FP libraries, installed as devDependencies of the
package: `lodash`, `es-toolkit` (and `es-toolkit/compat` where the core has no such function), `remeda` and `ramda`.
`tinybench` (2.9) runs every variant, and the test logs a table of
ops/sec per size. Run them with `npm run tests:performance`; they never gate CI.

| File                                                   | Compares                                             | Sizes                        |
| ------------------------------------------------------ | ---------------------------------------------------- | ---------------------------- |
| `ArrayExtensions.map.perf.test.ts`                     | `map` against the native method                      | 100 000                      |
| `ArrayExtensions.map.libraries.perf.test.ts`           | `map`                                                | 10, 1 000, 100 000, 1 000 000 |
| `ArrayExtensions.filter.libraries.perf.test.ts`        | `filter`                                             | 10 … 1 000 000               |
| `ArrayExtensions.chain.map-filter.perf.test.ts`        | `map → filter` against `_.chain`, `R.pipe`, ramda `pipe` | 10 … 1 000 000           |
| `unique.libraries.perf.test.ts`                        | `unique`                                             | 10 … 1 000 000               |
| `ArrayExtensions.chunk.perf.test.ts`                   | `chunk` by 3, the function and the wrapper           | 10 … 1 000 000               |
| `ArrayPrototype.push.perf.test.ts`                     | 100 `push` calls, immutable and mutable mode         | 10, 1 000, 100 000           |
| `ArrayExtensions.chain.writes.perf.test.ts`            | `map → push → sort → reverse`, immutable and mutable | 10 … 1 000 000               |
| `ObjectExtensions.pick.libraries.perf.test.ts`         | `pick` half of the keys                              | 10, 1 000, 100 000 keys      |
| `ObjectExtensions.omit.libraries.perf.test.ts`         | `omit` half of the keys                              | 10, 1 000, 100 000 keys      |
| `NumberExtensions.clamp.libraries.perf.test.ts`        | `clamp`, the function and the wrapper                | 10 … 1 000 000 calls         |
| `StringExtensions.capitalize.libraries.perf.test.ts`   | `capitalize` against `upperFirst` / remeda `capitalize` | 10 … 1 000 000 calls      |

Every variant must return the same value, which the test checks with `toEqual`, so a variant cannot win by doing
less. Small sizes show the cost of the wrapper itself, large sizes show who copies less. `omit` builds a new
object instead of deleting keys from a copy, because `delete` switches a V8 object to a slower dictionary mode, and
`clamp` uses plain comparisons, because `Math.min(Math.max())` measured several times slower. `chunk` copies every
chunk in a plain loop: `Array.from` with `slice` for each chunk was up to five times slower than lodash on small
chunks.
