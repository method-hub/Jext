# COL-ARR-02. Write modes

[Русская версия](../../ru/array/COL-ARR-02.md)

`MUST` · `done`

The source array passed to `collection()` is never changed, in any mode.

By default a wrapper is immutable: every write (`push`, `unshift`, `pop`, `shift`, `splice`, `fill`, `copyWithin`,
`reverse`, `sort`, `after`, `before`) works on a shallow copy and returns a new wrapper.

`mutable()` copies the array once and returns a wrapper that owns the copy. Writes on that wrapper change its own
array and return the same wrapper, so a long chain of writes copies only once. `mutable()` on a wrapper that is already
mutable returns it unchanged. `immutable()` returns a wrapper over the same array that copies again on the next write.
Operations that compute a new array (`map`, `filter`, `chunk`…) return a new wrapper and keep the mode.

The writes take their arguments as the native methods do: `push`, `unshift`, `splice`, `after` and `before` add an
array argument as one element. `pop` and `shift` return the wrapper of the remaining elements, not the removed element.
Copying methods (`with`, `toSorted`, `toReversed`, `toSpliced`) give an independent array in both modes.

`transform` and `up` receive the array without a copy and typed read-only in both modes (ADR 0004); a wrapper of the
array they return keeps the mode of the chain. A `readonly T[]` input is accepted, and `mutable()` makes it writable through the copy.
The standalone functions in `Array/extensions` never change their input.

Proved by:

- [mutable() and immutable()](../../../tests/Unit/Array/ArrayPipeline)
- [Writes in both modes](../../../tests/Unit/Array/ArrayPrototype)
- [after and before in mutable mode](../../../tests/Unit/Array/Extensions/Facade)
- [A chain through collection()](../../../tests/Feature/Collection/Collection.array.mutable.test.ts)
- [A frozen input](../../../tests/Feature/Collection/Collection.array.readonly.test.ts)
