# COL-PIPE-02. Errors travel the chain

[Русская версия](../../ru/pipeline/COL-PIPE-02.md)

`MUST` · `done`

An error thrown by a callback of a method that returns a wrapper does not leave the chain: the method returns a
failed chain, on which every method that returns a wrapper does nothing. `catch(handler)` recovers it with the value
the handler returns; `result()` ends any chain as `{ data, error }`; `assert(predicate, error)` fails the chain
without throwing. Without `catch`, the method that ends the chain with a raw value (`get`, `toJson`, `first`…) throws
the original error. A method that itself returns a raw value lets its callback's error out as it is (ADR 0006).

Proved by:

- [The failed chain](../../../tests/Unit/Abstracts/Failure)
- [`catch`](../../../tests/Unit/Pipeline/catch)
- [`assert`](../../../tests/Unit/Pipeline/assert)
- [`result`](../../../tests/Unit/Pipeline/result)
- [A chain through collection()](../../../tests/Feature/Collection/Collection.errors.test.ts)
