# @metapraxis/jext-collection: decision records

[Русская версия](../ru/README.md)

Decisions that affect only `@metapraxis/jext-collection`. Repository-wide decisions: [.github/docs/adr](../../../../.github/docs/adr/en/README.md).


| No.                                                    | Decision                                           | Status   |
| ------------------------------------------------------ | -------------------------------------------------- | -------- |
| [0001](0001-wrapper-ladder.md)                         | One wrapper ladder per type, immutable values      | accepted |
| [0002](0002-pipeline-callbacks-receive-the-wrapper.md) | Pipeline callbacks receive the wrapper             | accepted |
| [0003](0003-array-write-modes.md)                      | Opt-in in-place Array writes on a private copy     | accepted |
| [0004](0004-shared-pipeline-methods.md)                | Pipeline methods live once in the shared Pipeline  | accepted |
| [0005](0005-boolean-wrapper.md)                        | Booleans get a wrapper, and every check returns it | accepted |
| [0006](0006-errors-travel-the-chain.md)                | An error travels the chain until `catch`           | accepted |
| [0007](0007-pipe-fork-and-empty-values.md)             | `pipe`, `fork`, empty values, iteration and JSON   | accepted |
| [0008](0008-lazy-arrays-and-validate.md)               | Lazy arrays and `validate` with Standard Schema    | accepted |
| [0009](0009-plugins.md)                                | Plugins through `collection.extend({ use })`, the core knows none of them | accepted |
| [0010](0010-performance-contract.md)                   | Every method races the libraries, function against functions, wrapper against wrappers | accepted |
