# The class ladder: five layers, `self()` and `wrap()`

[Русская версия](../ru/ladder.md)

## Hierarchy: every type has the same five-layer ladder

```mermaid
classDiagram
    direction BT
    class Value~T~ {
        +value T
        +get() T
    }
    class Pipeline~T, W~ {
        +tap(logger) this
        +when(condition, step) W
        +unless(condition, step) W
        +alt(condition, left, right) W
        +cond(cases, otherwise) W
        +transform(callback) W
        +up(calls) ArrayExtensions
        +chain(steps) unknown
        +pipe(steps) Wrapped
        +fork(calls) ObjectExtensions
        +is(predicate) BooleanExtensions
        +assert(predicate, error) W
        +catch(handler) W
        +result() Result
        +whenEmpty(step) W
        +whenNotEmpty(step) W
        +otherwise(fallback) W
        +validate(schema) Wrapped
        #self()* W
        #blank()* boolean
        #wrapAny(value)* unknown
        #failed(error) Failure
    }
    class ArrayPipeline~T~ {
        +mutable() ArrayExtensions
        +immutable() ArrayExtensions
        +lazy() ArrayLazy
        #blank() boolean
        #edit(change) ArrayExtensions
        #wrap(array, inPlace)* ArrayExtensions
    }
    class ArrayRoot~T~ {
        +toString(separator) string
        +toJson() string
        +toXML(root, item) string
        +toObject() ObjectExtensions
        +toSet() Set
    }
    class ArrayPrototype~T~ {
        +map(callback) ArrayExtensions
        +filter(predicate) ArrayExtensions
        +push(...items) ArrayExtensions
        +pop() ArrayExtensions
    }
    class ArrayExtensions~T~ {
        +of(array)$ ArrayExtensions
        +after(anchor, ...items) ArrayExtensions
        +extract(...items) ArrayExtensions
        +groupBy(selector) Map
        #self() ArrayExtensions
        #wrap(array, inPlace) ArrayExtensions
        #wrapAny(value) unknown
    }
    Pipeline --|> Value
    ArrayPipeline --|> Pipeline
    ArrayRoot --|> ArrayPipeline
    ArrayPrototype --|> ArrayRoot
    ArrayExtensions --|> ArrayPrototype
```

From bottom to top:

| Layer           | File                       | Holds                                                                        |
| --------------- | -------------------------- | ---------------------------------------------------------------------------- |
| `Value`         | `src/Value.ts`             | The value, `get()`, `value` and `toJSON()`                                   |
| `Pipeline`      | `src/Pipeline.ts`          | For every type: conditionals, `tap`, `transform`, `up`, `chain`, `pipe`, `fork`, `is`, `whenEmpty`, `whenNotEmpty`, `otherwise`, `validate`, the error model (`assert`, `catch`, `result`) |
| `<T>Pipeline`   | `src/<T>/<T>Pipeline.ts`   | The typed `wrap()`, `blank()` (what "empty" means for the type) and the methods only that type has (Array: `mutable`, `immutable`, `lazy`) |
| `<T>Root`       | `src/<T>/<T>Root.ts`       | Conversions: `toString`, `toJson`, `toXML`, `toArray`, `toObject`…, and `[Symbol.iterator]` where there are items |
| `<T>Prototype`  | `src/<T>/<T>Prototype.ts`  | Native methods of the type that return a wrapper                             |
| `<T>Extensions` | `src/<T>/<T>Extensions.ts` | Jext methods; the only concrete class, the one `collection()` returns        |

Every layer except `<T>Extensions` is abstract. Only the Array ladder is drawn; the other types have the same
layers with their own methods:

| Type                  | `<T>Root`                                                  | `<T>Prototype`           | `<T>Extensions`         |
| --------------------- | ---------------------------------------------------------- | ------------------------ | ----------------------- |
| `ArrayExtensions<T>`  | `toString`, `toJson`, `toXML`, `toObject`, `toSet`         | `map`, `filter`          | `after`, `extract`      |
| `NumberExtensions`    | `toString`, `toJson`, `toBoolean`, `toArray`, `toObject`   | `toFixed`, `toPrecision` | `clamp`, `inRange`      |
| `BooleanExtensions`   | `toString`, `toJson`, `toXML`, `toNumber`, `toArray`       | — (none in `Boolean.prototype`) | `and`, `or`, `xor`, `not`, `choose` |
| `StringExtensions`    | `toString`, `toJson`, `toXML`, `toNumber`, `toArray`       | `trim`, `split`          | `capitalize`, `palindrome` |
| `ObjectExtensions<T>` | `toString`, `toJson`, `toXML`, `toArray`, `toMap`          | `keys`, `entries`        | `pick`, `omit`          |
| `SetExtensions<T>` ¹  | `toString`, `toJson`, `toXML`, `toArray`                   | `add`, `has`             | `map`, `filter`         |
| `MapExtensions<K, V>` ¹ | `toString`, `toJson`, `toXML`, `toObject`, `toArray`       | `set`, `has`             | `mapValues`, `filter`   |

¹ A plugin: `collection.extend({ use: [set, map] })` ([plugins](plugins.md)).

Plain objects have no useful prototype methods, so `ObjectPrototype` wraps the `Object.keys` and `Object.entries`
statics. `MapPrototype` wraps `has` and `set` but not `get`: the name `get()` already belongs to `Value` and ends
every chain.

## How a layer creates the next wrapper: `self()` and `wrap()`

A lower layer must return the concrete wrapper (`map` in `ArrayPrototype` returns `ArrayExtensions<U>`), but it
cannot import `ArrayExtensions` at runtime: `ArrayExtensions` extends it, so the import would be a cycle and the
class would be `undefined` when the lower layer is defined. Instead every `<T>Extensions` implements three protected
methods, and the lower layers call them:

| Method        | Declared in   | Does                                                                                   |
| ------------- | ------------- | -------------------------------------------------------------------------------------- |
| `self()`      | `Pipeline`    | Returns `this`, typed as the concrete wrapper `W`, for `when`, `unless`, `alt`, `cond`, `chain` |
| `wrap(value)` | `<T>Pipeline` | Returns `new <T>Extensions(value)`; may change the element type (`wrap<U>(array: U[])`) |
| `wrapAny(value)` | `Pipeline` | Wraps a value of any type, like `collection()`: for `transform` (same type) and `up` (an array) |

`wrapAny` calls the function `src/Abstracts/wrapAny.ts`, which `collection()` uses too: it picks the wrapper by the type of the
value at runtime. `Pipeline` cannot have a typed `wrap` for every type (TypeScript has no higher-kinded types), so
`transform` casts the result to `W` and `up` to `ArrayExtensions<R>`; the typed `wrap()` stays in `<T>Pipeline` for
the methods that need it. `ArrayExtensions` wraps an array through `wrap()`, so the result keeps the write mode of
the chain ([ADR 0004](../../adr/en/0004-shared-pipeline-methods.md)).

The lower layers import their own `<T>Extensions` with `import type`, which disappears from the compiled code.

```mermaid
flowchart BT
    P[Pipeline] --> V[Value]
    AP[ArrayPipeline] --> P
    AR[ArrayRoot] --> AP
    APr[ArrayPrototype] --> AR
    AE[ArrayExtensions] --> APr
    AP -. "import type" .-> AE
    APr -. "import type" .-> AE
    AR -- "toObject()" --> OE[ObjectExtensions]
    AR -- "toSet()" --> RS[["Set, raw"]]
```

Solid arrows are runtime imports, dotted ones are type-only. Conversions to another type do import that type at
runtime (`ArrayRoot` creates `ObjectExtensions`, `SetRoot` creates `ArrayExtensions`), so the
types still form cycles with each other. They are safe when a module is entered through `index.ts` or a
`<T>Extensions` file: every class is defined before any method runs. Importing an abstract layer such as
`SetRoot` first fails; `tests/Feature/Imports` checks that every `<T>Extensions` works as the first import.

Step by step, `collection([3, 1, 2]).filter((n) => n > 1)`:

1. `collection()` sees an array and returns `new ArrayExtensions([3, 1, 2])`; the array is not copied.
2. `filter` lives in `ArrayPrototype`. `this.value.filter(predicate)` builds a new array `[3, 2]`.
3. `this.wrap([3, 2])` runs the implementation from `ArrayExtensions`: `new ArrayExtensions([3, 2])`.
4. The original `[3, 1, 2]` is untouched, the chain continues on the new wrapper.
