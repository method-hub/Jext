# 0006. collection: an error travels the chain until `catch`, like a rejected promise

[Русская версия](../ru/0006-errors-travel-the-chain.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

A callback that threw (`JSON.parse` in `map`, a broken step of `when`) threw out of the middle of the chain. A chain
cannot know at that point whether a `catch` follows, and throwing is not in the spirit of a functional pipeline.
`@metapraxis/jext-http` already ends a request with `{ data, error }`.

## Decision

- A method that returns a wrapper and runs a callback (`map`, `filter`, `flatMap`, `sort`, `toSorted`, `every`,
  `some`, `dropWhile`, `takeWhile`, `distinctBy`, `sortBy`, `scan`, `map`/`filter` of sets and maps, and every method
  of `Pipeline`) catches what the callback throws and returns a failed chain, `Failure`, instead of a wrapper.
- `Failure` answers to every method of every wrapper. A method that returns a wrapper returns the same `Failure`
  without running; a method that ends the chain with a raw value (`get`, `value`, `toJson`, `toString`, `first`,
  `sum`…, the list `TERMINAL_NAMES`) throws the original error. Its methods are generated once from the prototypes of
  the wrapper classes, which `src/Abstracts/wrapAny.ts` hands over; no `Proxy`.
- `Pipeline` gets `assert(predicate, error)` (fails the chain without throwing), `catch(handler)` (the value the
  handler returns becomes the value of the chain; on a chain that did not fail, nothing) and `result()`
  (`{ data, error }`, like http).
- A method that ends the chain with a raw value and runs a callback (`find`, `reduce`, `sumBy`…) lets the error out
  as it is: there is no chain after it to carry the error.

## Consequences

- `collection(lines).map(JSON.parse).catch(() => []).get()` needs no `try`; without `catch` the original error, with
  its stack, is thrown by `get()` or another raw-value method.
- A failed chain is not an instance of the wrapper class (`instanceof` is `false`) and its methods have no work to do.
- `try/catch` in hot methods costs a few nanoseconds per call, seen only on tiny arrays: `filter` over 10 items
  went from 9.9M to 8.7M operations per second (median of three runs; 10.2M with the `try` removed), `map` over
  10 items from 9.5M to 9.2M; at 1 000 items and more the difference is within noise. At 10 items `filter` is still
  faster than lodash and remeda, and now behind ramda and es-toolkit.
- A test checks at compile time that `TERMINAL_NAMES` lists every method whose return type is not a wrapper.

## Alternatives considered

- A `Proxy` around the failed wrapper: no list of methods, but slower to call, opaque in the debugger, rejected by
  the maintainer.
- A check `if (this.failure !== null)` at the start of every method: touches about 180 methods of seven types, and a
  failed step that changes the type (`toNumber`, `pipe`) would return a wrapper without the methods of the next type.
- Catch only in `pipe`, `transform`, `chain`: `map(JSON.parse)` is the most common case and would still throw.
