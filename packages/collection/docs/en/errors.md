# Errors: a failed chain and `catch`

[Русская версия](../ru/errors.md)

Decision: [ADR 0006](../../adr/en/0006-errors-travel-the-chain.md). Requirement: COL-PIPE-02.

A chain does not throw from the middle. When a callback throws, the method returns a **failed chain** instead of a
wrapper, and the error travels on, like a rejected promise past every `then`, until `catch` or the end of the chain.

```ts
collection(['1', 'x', '3'])
    .map((text) => toNumber(text)) // throws on 'x': the chain fails here
    .filter((n) => n > 1)          // skipped
    .catch(() => [0])              // recovered: [0] is the value now
    .toString(',');                // '0'
```

## What fails a chain

- A callback that throws in a method that returns a wrapper: `map`, `filter`, `flatMap`, `sort`, `toSorted`, `every`,
  `some`, `dropWhile`, `takeWhile`, `distinctBy`, `sortBy`, `scan`, `map` and `filter` of sets, `mapValues` and
  `filter` of maps, and every callback, condition and step of `Pipeline` (`when`, `cond`, `transform`, `up`, `chain`,
  `pipe`, `fork`, `is`, `tap`, `whenEmpty`…).
- `assert(predicate, error)` when the value does not pass: the error is `new Error(message)` or what `error(value)`
  builds. Nothing is thrown.
- `validate(schema)` when the value does not pass a Standard Schema (Zod, Valibot, ArkType…): the error is a
  `ValidationError` with `issues` (what and where) and `value`. A schema that validates asynchronously fails the chain
  with a `TypeError`. A value that passes goes on as the output of the schema, typed by it:

  ```ts
  const { data, error } = collection(text)
      .pipe((raw) => JSON.parse(raw) as object)
      .validate(User)          // ObjectExtensions<User>, or a failed chain
      .pick(['id', 'name'])
      .result();
  error?.name;                 // 'ValidationError' or 'SyntaxError'
  ```

  The package exports only `collection()`, so recognise the error by its `name`. Decision:
  [ADR 0008](../../adr/en/0008-lazy-arrays-and-validate.md).

A method that ends the chain with a raw value and runs a callback (`find`, `reduce`, `sumBy`, `groupBy`…) lets the
error out as it is: there is no chain after it to carry the error.

## How it works: `Failure`

```mermaid
flowchart LR
    W[wrapper] -- "map(callback)" --> T{callback throws?}
    T -- no --> N[new wrapper]
    T -- yes --> F["Failure(error)"]
    F -- "filter, toObject, clamp, … (any method that returns a wrapper)" --> F
    F -- "catch(handler)" --> C["wrapper of handler(error)"]
    F -- "result()" --> RES["{ data: null, error }"]
    F -- "get, toJson, first, … (TERMINAL_NAMES)" --> X[[throws the original error]]
```

`src/Abstracts/Failure.ts` is one class for every type. The first time a `Failure` is created, it walks the
prototypes of the seven wrapper classes and defines every method name on `Failure.prototype`:

- a name from `TERMINAL_NAMES` (`get`, `value`, `toJson`, `toString`, `toXML`, `toJSON`, `first`, `sum`, `find`,
  `[Symbol.iterator]`…, the methods whose return type is not a wrapper) throws the original error;
- any other name returns the same `Failure`, so the chain goes on whatever type the failed step would have returned:
  `collection('{bad').pipe(JSON.parse).clamp(0, 10).toFixed(2)` skips both.

`Failure` imports no wrapper: `src/Abstracts/wrapAny.ts` hands the classes over through `Failure.install`, so the
import cycle stays as before. A test (`tests/Unit/Abstracts/Failure/terminals`) compares `TERMINAL_NAMES` with the
return types of all wrappers at compile time, so a new raw-value method cannot be forgotten.

On a chain that did not fail, `catch` returns the same wrapper and `result()` returns `{ data: value, error: null }`.

## Ending a chain

| How                 | Chain did not fail        | Chain failed                             |
| ------------------- | ------------------------- | ---------------------------------------- |
| `get()`, `toJson()`… | the value                 | throws the original error, with its stack |
| `result()`          | `{ data: value, error: null }` | `{ data: null, error }`              |
| `catch(handler)`    | the same wrapper          | the wrapper of what `handler` returns     |

`catch` is typed by the chain at its place: on a `string[]` chain the handler must return a `string[]`. There is no
`get(fallback)`: recovering is written explicitly.

## Cost

A `try/catch` in a method costs a few nanoseconds per call. It shows only on tiny arrays: `filter` over 10 items went
from 9.9M to 8.7M operations per second; from 1 000 items the difference is within noise (ADR 0006).
