# 0008. collection: lazy arrays and `validate` with Standard Schema

[Русская версия](../ru/0008-lazy-arrays-and-validate.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

Every Array step builds a new array, so `map → filter → take(10)` over a million elements maps and filters all of
them first; lodash, remeda and ramda have lazy forms for this. Checking an unknown value (parsed JSON, storage)
against a schema had to leave the chain, although http already validates with Standard Schema.

## Decision

- `ArrayPipeline.lazy()` returns `ArrayLazy<T>` (`src/Array/ArrayLazy.ts`), outside the ladder. It records `map`,
  `filter`, `take`, `drop`, `takeWhile`, `dropWhile` and runs them on `get()`, `first()`, `find()`, `toArray()`,
  `toJSON()` and the iterator in one `for` loop over the array, which is not copied. `take` and `takeWhile` stop the
  loop. Every step is a map or a filter (`take`, `drop`, `takeWhile`, `dropWhile` are filters with counters made for
  each pass), so the inner loop has one shape; a rejected element leaves it with a labeled `continue`, which needs one
  `eslint-disable max-depth` with a reason.
- Lazy callbacks receive only the element, as in lodash: an index would differ from step to step and cost each step
  a counter.
- `ArrayLazy` is not a wrapper: it takes `wrap` from `ArrayPipeline`, so `toArray()` keeps the write mode and no
  import cycle appears. A throwing callback throws from `get()`, `first()` and `find()` (they end the chain) and
  fails the chain in `toArray()`. On a failed chain `lazy()` and the lazy methods skip, `get()` throws.
- `Pipeline.validate(schema)` for every type: the value goes to `schema['~standard'].validate`; the output gets the
  wrapper `collection()` would give it (`Wrapped<InferOutput<S>>`). Issues fail the chain with `ValidationError`
  (`issues`, `value`, a message from the first issue), an asynchronous schema fails it with a `TypeError` until async
  chains exist. The Standard Schema types are copied from http (`src/Abstracts/StandardSchema.ts`): the packages do
  not depend on each other.
- The package exports only `collection()` (its CommonJS types are `export = collection`), so `ValidationError` is
  recognised by `name` and `issues`.

## Consequences

- Speed, `npm run tests:performance` (`ArrayLazy.map-filter-take.perf.test.ts`), ops/s, more is better:

  | Case                         | jext lazy | eager jext | lodash `chain` | remeda `pipe` | ramda `transduce` |
  | ---------------------------- | --------- | ---------- | -------------- | ------------- | ----------------- |
  | map → filter → take(100), 1k   | 142 k     | 70 k       | 184 k          | 156 k         | 30 k              |
  | map → filter → take(100), 1M   | 132 k     | 48         | 166 k          | 145 k         | 29 k              |
  | map → filter, 1k               | 59 k      | 89 k       | 83 k           | 59 k          | —                 |
  | map → filter, 1M               | 55        | 65         | 61             | 48            | —                 |

  `take` over a million elements is about 2,800 times faster than the eager chain. The lazy chain is on par with
  remeda, ahead of ramda and up to 25% behind lodash `chain`; reading the whole of a small array is faster eagerly.
  This is accepted for now and stays a target of the performance work.
- Two more public methods (`lazy`, `validate`) and two internal types (`ArrayLazy`, `ValidationError`); no runtime
  dependency.
