---
'@metapraxis/jext-collection': minor
---

Add plugins: `collection.extend({ use: [...] })` returns a `collection` that also wraps the plugin types. `Set` and `Map` move out of the core into the plugins `@metapraxis/jext-collection/set` and `/map`, and a new plugin `@metapraxis/jext-collection/array-buffer` wraps an `ArrayBuffer`. Breaking: without the plugins `collection(new Set())` and `collection(new Map())` give an object wrapper, and `toSet()` / `toMap()` return the raw `Set` / `Map`.
