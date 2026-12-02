# Array write modes: `mutable()` and `immutable()`

[Русская версия](../ru/write-modes.md)

An Array wrapper is immutable by default: every write returns a new wrapper over a new array. A long chain of
writes therefore copies the array once per step. `mutable()` lets the chain copy once and then write in place.
Decision: [ADR 0003](../../adr/en/0003-array-write-modes.md). Requirement:
[COL-ARR-02](../../spec/en/array/COL-ARR-02.md).

## The rule

- The array passed to `collection()` is never changed, in any mode.
- `mutable()` copies the array once and returns a wrapper that owns the copy. On a wrapper that is already mutable it
  returns the same wrapper and copies nothing.
- A write on a mutable wrapper (`push`, `unshift`, `pop`, `shift`, `splice`, `fill`, `copyWithin`, `reverse`, `sort`,
  `after`, `before`) changes the wrapper's own array and returns the same wrapper.
- `immutable()` returns a wrapper over the same array; its next write copies again.
- A method that computes a new array (`map`, `filter`, `chunk`, `toSorted`…) returns a new wrapper and keeps the
  mode.

## The modes in one chain

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Immutable: collection(source)
    Immutable --> Immutable: push / sort / … (copy, new wrapper)
    Immutable --> Mutable: mutable() (one copy)
    Mutable --> Mutable: push / sort / … (in place, same wrapper)
    Mutable --> Mutable: mutable() (same wrapper)
    Mutable --> Immutable: immutable() (same array, no copy)
    Immutable --> [*]: get()
    Mutable --> [*]: get()
```

```ts
const source = [3, 1];

const result = collection(source) // immutable: source is safe
    .mutable() //                     one copy: [3, 1]
    .push(2) //                        in place: [3, 1, 2], same wrapper
    .sort() //                         in place: [1, 2, 3], same wrapper
    .immutable() //                    same array, copies from now on
    .push(4) //                        copy: [1, 2, 3, 4], new wrapper
    .get();

source; // [3, 1]
```

## How it is built

`ArrayPipeline` keeps the mode in the field `inPlace`. Every write goes through `edit(change)`:

```mermaid
flowchart LR
    W["write(...)"] --> E{"inPlace?"}
    E -- yes --> I["change(this.value)<br/>return this"]
    E -- no --> C["copy = this.value.slice()<br/>change(copy)<br/>return wrap(copy)"]
```

`wrap(array, inPlace = this.inPlace)` creates the next wrapper and carries the mode forward. `mutable()` is
`wrap(this.value.slice(), true)`; `immutable()` is `wrap(this.value, false)`. `transform` gives its callback the
wrapper's own array in mutable mode and a copy otherwise; every branch of `up` gets its own copy.

## `pop` and `shift` return the wrapper

The native `pop` and `shift` return the removed element. In a chain that would end the chain, so the wrapper methods
return the wrapper of the remaining elements. Read the element first with `last()` or `first()`:

```ts
const queue = collection([1, 2, 3]);
const next = queue.first(); // 1
const rest = queue.shift().get(); // [2, 3]
```

The other writes take their arguments as the native methods do: `push([1, 2])` adds one element, the array; spread it
to add its elements, `push(...items)`.

## Copies are shallow

Both modes copy the array, not its elements: objects inside are shared between the source and the result. Change an
element with `map` and a new object if the source must stay as it was.
