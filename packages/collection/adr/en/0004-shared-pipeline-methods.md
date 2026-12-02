# 0004. collection: pipeline methods live once in the shared Pipeline

[Русская версия](../ru/0004-shared-pipeline-methods.md)

- Status: accepted
- Date: 2026-12-02
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

`transform`, `up` and `chain` were written six times, once in every `<T>Pipeline`, because the shared `Pipeline`
cannot import a wrapper at runtime: every `<T>Extensions` extends it, so the import is a cycle (ADR 0002). The six
copies differed only in how they copied the value and which wrapper they created. `transform` and `up` copied the
whole value before every callback, `up` once per callback, so five callbacks on a million items made five copies.
The next methods (`pipe`, `fork`, `is`, `catch`, `otherwise`) would have needed six copies each.

## Decision

`Pipeline` declares one more abstract method, `wrapAny(value)`, and every `<T>Extensions` implements it with one
line through `src/Abstracts/wrapAny.ts`, the function that picks the wrapper by the runtime type (`collection()` now calls it
too). With it, the shared methods live once in `Pipeline`:

- `transform(callback)` keeps the type: `(value: ReadonlyValue<T>) => T`. Another element type or shape goes through
  `chain` (and `pipe` later).
- `up(calls)` collects results of any type into `ArrayExtensions<R>`.
- `chain(...steps)` takes one to five steps, passes each the result of the previous one and returns the last result,
  of any type.

`transform` and `up` pass the value without a copy. Its type is read-only (`ReadonlyValue<T>`: `readonly T[]`,
`ReadonlyMap`, `ReadonlySet`, `Readonly<T>`), so a callback builds a new value instead of changing it. Every
`<T>Pipeline` stays: it keeps the typed `wrap()`, which may change type parameters (`ArrayExtensions<T>` →
`ArrayExtensions<U>`) and which TypeScript cannot express in the shared class, and it is the place for methods
only that type has.

## Consequences

- One implementation and one set of tests (`tests/Unit/Pipeline/<method>`) for every type; new shared methods are
  written once.
- `transform` no longer changes the element type (`transform((a) => a.map(String))` does not compile); `chain`
  returns what its last step returns instead of requiring the same wrapper kind.
- No copies in `transform` and `up`: a callback that casts the read-only type away can change the user's value.
- `wrapAny` checks the type at runtime, slightly slower than `new`; hot methods (`map`, `filter`…) still use `wrap()`.
- `src/Abstracts/wrapAny.ts` imports every wrapper; it is safe to load first (`tests/Feature/Imports`).
- Write modes (ADR 0003): `ArrayExtensions` wraps an array through `wrap()`, so the result of `transform` and `up`
  keeps the mode of the chain. In a mutable chain `transform` no longer receives the array to edit in place: the
  write methods (`push`, `sort`, `splice`…) do that.

## Alternatives considered

- Keep six copies per method: every new method multiplies the code and the tests by six.
- A registry of wrapper constructors: depends on which modules were loaded (rejected in ADR 0002).
- Remove `<T>Pipeline`: the typed `wrap()` and type-only methods (`lazy` of arrays) need a layer.
- Keep `transform<R>` with another element type in `<T>Pipeline`: two places for one method; `chain` covers it.
