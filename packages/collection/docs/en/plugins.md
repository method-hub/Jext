# Plugins: `collection.extend({ use })`

[Русская версия](../ru/plugins.md)

A type that not every app needs is a plugin in a subpath export, as in http
([ADR 0009](../../adr/en/0009-plugins.md)). The core knows no plugin by name, and an app that does not import a plugin
does not bundle it.

```ts
import collection from '@metapraxis/jext-collection';
import { arrayBuffer } from '@metapraxis/jext-collection/array-buffer';

const binary = collection.extend({ use: [arrayBuffer] });

binary(Uint8Array.of(1, 2, 3).buffer).slice(1).toArray().get(); // [2, 3]
binary([1, 2]).map((n) => n * 2).get(); // [2, 4]: the core types work as before
collection(new ArrayBuffer(2)); // ObjectExtensions: collection itself has no plugin
```

The core wraps Array, Number, String, Boolean and Object. Three plugins come with the package:

| Plugin        | Import                                    | Wrapper                  |
| ------------- | ----------------------------------------- | ------------------------ |
| `set`         | `@metapraxis/jext-collection/set`          | `SetExtensions<T>`       |
| `map`         | `@metapraxis/jext-collection/map`          | `MapExtensions<K, V>`    |
| `arrayBuffer` | `@metapraxis/jext-collection/array-buffer` | `ArrayBufferExtensions`  |

`toSet()` and `toMap()` stay in the core and return the raw `Set` and `Map`: `app(collection(list).toSet())` goes on
with the plugin wrapper.

## How a value finds its wrapper

```mermaid
flowchart LR
    V[binary value] --> P1{arrayBuffer.test}
    P1 -- true --> W1[arrayBuffer.wrap: ArrayBufferExtensions]
    P1 -- false --> P2{next plugin test}
    P2 -- false --> C[wrapAny: the core wrappers]
```

`collection.extend` calls `extend(wrapAny, [], use)` from `src/Abstracts/extend.ts`. It returns a function that asks
the plugins in the order of installation and hands every other value to `wrapAny`, the same function `collection()`
uses. The list is copied when `extend` is called: changing the `use` array later changes nothing. A plugin whose
`name` is installed is skipped. The returned function has `extend` too:

```ts
const app = binary.extend({ use: [dates] }); // array-buffer, then dates, then the core
```

## A plugin

```ts
interface Plugin<I, W, C = (value: I) => W> {
    name: string;
    test(value: unknown): value is I; // is the value mine?
    wrap(value: I): W; // my wrapper for it
    wrapper?: abstract new (...args: never[]) => unknown; // the class of W, for a failed chain
    terminals?: readonly PropertyKey[];
    '~call'?: C; // types only: the call signature, generic for Set and Map // methods of W that return a raw value
}
```

A plugin wrapper is a ladder like a core one (`src/ArrayBuffer/`: `ArrayBufferPipeline` → `ArrayBufferRoot` →
`ArrayBufferPrototype` → `ArrayBufferExtensions`), so it has every shared method: `when`, `pipe`, `catch`, `whenEmpty`…
`extend` hands `wrapper` and `terminals` to `Failure.adopt`: after an error a failed chain skips `slice` and throws on
`byteLength()`, as it does for core methods ([errors](errors.md)).

## What a plugin wrapper does not do

No context travels the chain: a wrapper made inside a chain (`chain`, `pipe`, `up`, a conversion) knows only the core
types. To get a plugin wrapper again, pass the value to the extended function: `binary(chain.get())`. This keeps one
field per wrapper and no extra work on every step of `map` or `filter`.

## Types

The extended function is the intersection of one call signature per plugin, then the core overloads:

```ts
binary(new ArrayBuffer(1)); // ArrayBufferExtensions
binary([1]); // ArrayExtensions<number>
```

## Size

| Import                                | min + gzip |
| ------------------------------------- | ---------- |
| `collection`                          | 6.00 KB    |
| `collection` + `set`, `map`, `array-buffer` | 6.62 KB |

`tests/Size/Collection` checks that the core is smaller than lodash, es-toolkit, remeda and ramda imported whole
(26.18, 11.30, 10.24 and 15.66 KB) and that the core bundle has no plugin code.
