# @metapraxis/jext-collection

## 0.1.0

### Minor Changes

- a803135: Expand the Array wrapper and publish its standalone extensions. Array writes copy by default; `mutable()` copies the array once and lets the next writes change that copy, `immutable()` turns copying back on, and the array passed to `collection()` is never changed. `push`, `unshift`, `splice`, `after`, `before` and `except` take an array argument as one element, like the native methods. `chunk` is faster.
- 0f549d4: Add `collection(true)` with `BooleanExtensions` (`and`, `or`, `xor`, `not`, `choose`) and the shared methods `pipe`, `fork`, `is`, `assert`, `catch`, `result`, `whenEmpty`, `whenNotEmpty`, `otherwise` and `validate` (Standard Schema), lazy Array chains with `lazy()`; wrappers support `JSON.stringify` and iteration. Breaking: checks (`every`, `some`, `includes`, `has`, `empty`, `same`, `equal`, `inRange`, `palindrome`, `toBoolean`) return a `BooleanExtensions` (read it with `get()`), and a callback that throws inside a chain fails the chain instead of throwing at once: the error is thrown by `get()` and the other raw-value methods, or handled by `catch` / `result()`.
- 69907b8: Add plugins: `collection.extend({ use: [...] })` returns a `collection` that also wraps the plugin types. `Set` and `Map` move out of the core into the plugins `@metapraxis/jext-collection/set` and `/map`, and a new plugin `@metapraxis/jext-collection/array-buffer` wraps an `ArrayBuffer`. Breaking: without the plugins `collection(new Set())` and `collection(new Map())` give an object wrapper, and `toSet()` / `toMap()` return the raw `Set` / `Map`.
- b9d6a5e: `transform`, `up` and `chain` move to the shared `Pipeline`: callbacks get the value without a copy, typed read-only; `transform` keeps the type of the wrapper; `chain` takes 1 to 5 steps and returns the result of the last one.
- fb5b275: First public release under the `@metapraxis` npm scope. What it contains is listed below in "First public release".

## First public release

`collection(value)` wraps an array, string, number, object, `Set` or `Map` into a typed, immutable, chainable
object.

- Six types with the same ladder of classes: `<T>Root` (conversions), `<T>Prototype` (native methods), `<T>Pipeline`
  (`transform`, `up`, `chain`, `tap`, `when`, `unless`, `alt`, `cond`) and `<T>Extensions` (own methods).
- Own methods: `ArrayExtensions` (`after`, `extract`, `map`, `filter`), `NumberExtensions` (`clamp`, `inRange`),
  `StringExtensions` (`capitalize`, `palindrome`), `ObjectExtensions` (`pick`, `omit`), `SetExtensions` (`map`,
  `filter`, `add`, `has`), `MapExtensions` (`mapValues`, `filter`, `has`, `set`).
- Native methods: `toFixed`, `toPrecision`, `trim`, `split`, `keys`, `entries` and others on `<T>Prototype`.
- Conversions on every `<T>Root`: `toString`, `toJson`, `toXML` (escaped, no dependencies) and moves between types
  (`toSet`, `toObject`, `toArray`, `toMap`, `toNumber`, `toBoolean`).
- Pipeline steps receive the wrapper, so a step can call any method of the type (ADR 0002).
- The pure functions behind the methods can be imported on their own (`@Collection/Array/extensions`).
- Performance tests against lodash, es-toolkit, remeda and ramda up to 1,000,000 elements.
- JSDoc with `@example` on every public method.
