# Entry: `collection()` picks a wrapper by the value type

[Русская версия](../ru/entry.md)

```mermaid
flowchart LR
    V(["collection(value)"]) --> A{isArray?}
    A -- yes --> AE["ArrayExtensions#lt;T#gt;"]
    A -- no --> S{isString?}
    S -- yes --> SE[StringExtensions]
    S -- no --> N{isNumber?}
    N -- yes --> NE[NumberExtensions]
    N -- no --> B{isBoolean?}
    B -- yes --> BE[BooleanExtensions]
    B -- no --> ST{isSet?}
    ST -- yes --> STE["SetExtensions#lt;T#gt;"]
    ST -- no --> M{isMap?}
    M -- yes --> ME["MapExtensions#lt;K, V#gt;"]
    M -- no --> O{isObject?}
    O -- yes --> OE["ObjectExtensions#lt;T#gt;"]
    O -- no --> U[undefined]
```

Source: `index.ts`, which calls `src/Abstracts/wrapAny.ts`; type guards in `src/types.ts`. Arrays, sets and maps are
objects too, so they are checked before `isObject` (a `Date` or a `RegExp` gets `ObjectExtensions`). Any other value
(`null`, `undefined`, a function, a bigint, a symbol) returns `undefined`. `pipe`, `choose` and `catch` pick the
wrapper of their result the same way, but give such a value back as it is. The value is not
copied when it is wrapped: `collection(array).get()` is the same array. By default, writes use a shallow copy. An Array chain may opt into in-place writes.

```ts
collection([1, 2]);                 // ArrayExtensions<number>
collection('abc');                  // StringExtensions
collection(42);                     // NumberExtensions
collection(true);                   // BooleanExtensions
collection(new Set([1]));           // SetExtensions<number>
collection(new Map([['a', 1]]));    // MapExtensions<string, number>
collection({ a: 1 });               // ObjectExtensions<{ a: number }>
```
