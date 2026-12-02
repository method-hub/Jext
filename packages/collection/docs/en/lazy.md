# Lazy arrays: one pass with `lazy()`

[Русская версия](../ru/lazy.md)

Every ordinary Array step builds a new array. `map → filter → take(10)` over a million elements maps a million
elements, filters a million and only then keeps ten. `lazy()` records the steps instead and runs them on each element
in turn, so the chain stops as soon as it has what it needs. Decision:
[ADR 0008](../../adr/en/0008-lazy-arrays-and-validate.md). Requirement: [COL-ARR-03](../../spec/en/array/COL-ARR-03.md).

```ts
const million = Array.from({ length: 1_000_000 }, (_item, index) => index);

collection(million)
    .lazy() //                       ArrayLazy<number>: nothing runs yet
    .map((n) => n * 2) //            recorded
    .filter((n) => n % 3 === 0) //   recorded
    .take(3) //                      recorded
    .toArray() //                    runs: reads 7 elements, not a million
    .toString(','); //               '0,6,12'
```

## The methods

| Method                                             | Returns              | Runs the steps |
| -------------------------------------------------- | -------------------- | -------------- |
| `map`, `filter`, `take`, `drop`, `takeWhile`, `dropWhile` | a new `ArrayLazy` | no             |
| `get()`                                            | `T[]`                | yes, to the end or to the stop of `take` |
| `first()`, `find(predicate)`                       | `T \| undefined`     | until the first result |
| `toArray()`                                        | `ArrayExtensions<T>` | yes, then the chain goes on eagerly |
| `toJSON()`, `[Symbol.iterator]`                    | the array, an iterator | yes          |

A step returns a new lazy chain and leaves the old one as it is, so two chains can grow from one. The callbacks
receive only the element, not an index: an index would mean something different at every step.

## How it is built

`ArrayLazy` (`src/Array/ArrayLazy.ts`) holds the source array, the list of steps and the `wrap` of the chain that
called `lazy()`. It is not a wrapper and does not extend the ladder: it needs no conditionals, and a separate class
keeps the eager methods free of checks.

Every step is either a map, whose callback returns the new element, or a filter, whose callback returns whether to
keep it. `take`, `drop`, `takeWhile` and `dropWhile` are filters with their own counters, created anew for every
pass, so a lazy chain can be read twice with the same result:

| Step           | Kind   | The callback of one pass                                         |
| -------------- | ------ | ---------------------------------------------------------------- |
| `map(fn)`      | map    | `fn`                                                             |
| `filter(fn)`   | filter | `fn`                                                             |
| `take(n)`      | filter | counts the elements; at `n` sets `pass.done`, returns `true`     |
| `drop(n)`      | filter | returns `false` for the first `n` elements                       |
| `takeWhile(fn)`| filter | returns `fn(value)`; the first `false` also sets `pass.done`     |
| `dropWhile(fn)`| filter | returns `false` until `fn` first returns `false`, then always `true` |

```mermaid
flowchart TD
    R["get() / toArray() / first()"] --> C["create the callbacks of the steps for this pass"]
    C --> L{"next element<br/>and not pass.done?"}
    L -- no --> E[return the result]
    L -- yes --> S["out = callback(current)"]
    S --> K{"kind?"}
    K -- map --> M["current = out"] --> N{"more steps?"}
    K -- filter --> F{"out?"}
    F -- no --> L
    F -- yes --> N
    N -- yes --> S
    N -- no --> P["result.push(current)"] --> Q{"result is long enough?<br/>(first: 1)"}
    Q -- no --> L
    Q -- yes --> E
```

Step by step, `collection([1, 2, 3, 4]).lazy().map((n) => n * 10).filter((n) => n > 15).take(1).get()`:

1. `lazy()` creates `ArrayLazy` over `[1, 2, 3, 4]`; the array is not copied.
2. `map`, `filter` and `take` each return a new `ArrayLazy` with one more step; nothing runs.
3. `get()` creates the callbacks of the pass: `n * 10`, `n > 15` and the counter of `take(1)`.
4. Element `1`: `map` gives `10`, `filter` rejects it, the loop goes to the next element.
5. Element `2`: `map` gives `20`, `filter` keeps it, `take` counts 1 of 1 and sets `pass.done`; `20` goes into the
   result.
6. The loop sees `pass.done` and stops: `3` and `4` are never read. The result is `[20]`.

## Errors and modes

A callback that throws throws from `get()`, `first()` and `find()`, which end the chain, and fails the chain in
`toArray()`, which goes on with a wrapper. On a failed chain `lazy()` and the lazy steps do nothing, and `get()` throws
the error. `toArray()` returns a wrapper in the write mode of the chain that called `lazy()`: after `mutable()` the
writes go on in place on the new array.

## When to use it

- Long arrays and chains that end with `take`, `first`, `find` or `takeWhile`: the lazy chain reads only what it
  needs.
- Several steps over a large array: no intermediate arrays.
- A small array read whole: the eager chain is faster. Numbers against lodash, remeda and ramda: ADR 0008 and
  `tests/Performance/ArrayLazy.map-filter-take.perf.test.ts`.
