# @metapraxis/jext-collection architecture

[Русская версия](../ru/README.md)

`collection(value)` wraps a value in a typed object. Every method of that object returns one of four things:
a **new instance of the same wrapper**, the **same instance** (`this`), a **wrapper of another type**, or a
**raw value** that ends the chain. These chapters show how the wrappers are built, how they create each other, what
every method returns and how the package is measured against other libraries.
Decisions: [`adr/`](../../adr/en/README.md). Requirements: [`spec/`](../../spec/en/README.md).

## Chapters

- [Entry: `collection()` picks a wrapper by the value type](entry.md)
- [The class ladder: five layers, `self()` and `wrap()`](ladder.md)
- [Conditionals: steps receive the wrapper](conditionals.md)
- [Errors: a failed chain and `catch`](errors.md)
- [Conversions and transitions between types](conversions.md)
- [Method return table](returns.md)
- [Pure functions and copies](functions.md)
- [Array write modes: `mutable()` and `immutable()`](write-modes.md)
- [Lazy arrays: one pass with `lazy()`](lazy.md)
- [Plugins: `collection.extend({ use })`](plugins.md)
- [Performance tests](performance.md)

## In one paragraph

`collection()` checks the type of the value and returns its `<T>Extensions` wrapper. Every type has the same ladder:
`Value` holds the value, `Pipeline` adds the methods every type shares (conditionals, `pipe`, `fork`, `is`, `catch`…),
`<T>Pipeline` the typed `wrap()`, `<T>Root` the conversions to other
types, `<T>Prototype` the native methods and `<T>Extensions` the Jext methods. A method calls a pure function from
`src/<T>/extensions/` and wraps its result, so the functions can also be imported alone. Values are copied before a
write; an Array wrapper can opt into writing to its own copy with `mutable()`.

## Next types

Other types (Bigint, Date, Json, RegExp, Symbol, WeakMap, WeakSet, Math) were removed until they are discussed.
