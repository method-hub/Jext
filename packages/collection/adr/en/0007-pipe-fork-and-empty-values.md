# 0007. collection: `pipe`, `fork`, checks for an empty value, iteration and JSON

[Русская версия](../ru/0007-pipe-fork-and-empty-values.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

A chain could not leave its type without ending (from an array to its sum and on), `up` returned results by
position, "is it empty" was written by hand in every `when`, and a wrapper was neither iterable nor serializable:
`JSON.stringify(collection([1]))` wrote the private field.

## Decision

- `Pipeline.pipe(...steps)`: one to eight ordinary functions; the first receives the value (not copied), each next
  the previous result. The last result gets the wrapper `collection()` would give it, typed by `Wrapped<R>`
  (`src/Abstracts/Wrapped.ts`); a value without a wrapper (`null`, a function) is returned as it is.
- `Pipeline.fork({ name: callback })`: the named form of `up`, an `ObjectExtensions` with the exact type of each field.
- `Pipeline.whenEmpty(step)`, `whenNotEmpty(step)`, `otherwise(fallback)` for every type. "Empty" is `blank()`,
  implemented by each `<T>Pipeline`: no elements (array, set, map), no own keys (object), `''` (string, spaces are
  content), `NaN` (number), never (boolean).
- `[Symbol.iterator]` in `<T>Root` of the types that hold items: Array, String (code points), Object (`[key, value]`
  pairs), Set, Map (entries). Number and Boolean have none.
- `Value.toJSON()` returns the value; `SetRoot` and `MapRoot` return an array and a plain object, like their `toJson`.

## Consequences

- `collection(orders).pipe(sumPrices).clamp(0, 100)` changes type without ending the chain; `transform` stays for
  "same type".
- `pipe` passes the value without a copy and typed as it is, so functions with mutable parameters (`(list: number[])`)
  plug in; they must not change it.
- A wrapper goes straight into `JSON.stringify`, a request body, `for…of` and spread.
- `whenEmpty` on a number or a boolean is rarely useful but harmless; one rule for all types.

## Alternatives considered

- `pipe` in each `<T>Pipeline`: six copies, rejected by ADR 0004.
- An overload of `up` that takes an object: one name for two return types.
- `blank()` of a string with `trim()`: hides content; `.trim().whenEmpty(…)` says it explicitly.
- A shared `Root` layer for `toJSON` and the iterator: only `toJSON` is common, one line in `Value`.
