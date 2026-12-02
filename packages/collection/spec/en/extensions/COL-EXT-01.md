# COL-EXT-01. Extend a collection

[Русская версия](../../ru/extensions/COL-EXT-01.md)

`MUST` · `done`

`collection.extend([plugin])` returns a new callable collection. Registrations accumulate on the new collection, and wrapping an optional value uses that collection's registration or returns `Value<T>`. Array operations and transitions through the six built-in wrappers carry the registrations forward.

The initial plugin is `arrayBuffer`, imported from `@metapraxis/jext-collection/array-buffer`. That subpath also exports the standalone `ArrayBufferExtensions` class and `toBytes` helper. `Array.toArrayBuffer()` writes unsigned 8-bit values to a fresh buffer using JavaScript's `Uint8Array` conversion. With the plugin installed it returns `ArrayBufferExtensions`; otherwise it returns `Value<ArrayBuffer>`. The factory behaves the same way for an existing native buffer.

A tuple of registrations carries the exact installed module names in TypeScript. A dynamic array may be empty, so its return type exposes only what was guaranteed before the call.

Proved by

- [Factory isolation](../../../tests/Feature/Extensions/Collection.extend.isolation.test.ts)
- [Array conversion](../../../tests/Feature/Extensions/Collection.extend.array-chain.test.ts)
- [Transitions between types](../../../tests/Feature/Extensions/Collection.extend.wrapper-transitions.test.ts)
- [Dynamic registrations](../../../tests/Feature/Extensions/Collection.extend.dynamic-list.test.ts)
- [Standalone import](../../../tests/Feature/Imports/Imports.ArrayBufferExtensions.first.test.ts)
