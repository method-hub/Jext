# COL-PLG-02. The set, map and array-buffer plugins

[Русская версия](../../ru/plugins/COL-PLG-02.md)

`MUST` · `done`

The core wraps Array, Number, String, Boolean and Object; a `Set` and a `Map` are wrapped as objects, and `toSet()`
and `toMap()` return the raw `Set` and `Map`. `@metapraxis/jext-collection/set` and `/map` export `set` and `map`,
which wrap them into `SetExtensions` and `MapExtensions` keeping the element types.

`@metapraxis/jext-collection/array-buffer` exports `arrayBuffer`, `ArrayBufferExtensions`, `isArrayBuffer` and
`toBytes`. The plugin wraps an `ArrayBuffer`, also one from another realm, and leaves a `SharedArrayBuffer`, a typed
array and any other value to the core. `byteLength()` returns the number of bytes, `slice(start, end)` copies a range
like the native method, `toArray()` returns the bytes as numbers from 0 to 255; the buffer is never changed. A buffer
without bytes is empty for `whenEmpty`.

Proved by:

- [ArrayBuffer wrapper and functions](../../../tests/Unit/ArrayBuffer)
- [Through collection.extend](../../../tests/Feature/Plugins)
- [A set and a map without plugins](../../../tests/Feature/Collection/Collection.set.core.test.ts)
- [toSet](../../../tests/Unit/Array/ArrayRoot/ArrayRoot.toSet.duplicates.test.ts), [toMap](../../../tests/Unit/Object/ObjectRoot/ObjectRoot.toMap.result.test.ts)
- [Loaded first](../../../tests/Feature/Imports/Imports.array-buffer.first.test.ts)
