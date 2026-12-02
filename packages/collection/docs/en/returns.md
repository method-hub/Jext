# Method return table

[Русская версия](../ru/returns.md)

Kinds: **new, same type** — a new instance of the same wrapper; **same instance** — `this`; **other wrapper** —
another `*Extensions`; **raw** — a plain value.

| Class                | Method                                               | Returns                                | Kind                         |
| -------------------- | ---------------------------------------------------- | -------------------------------------- | ---------------------------- |
| `Value`              | `get(), value`                                       | `T`                                    | raw                          |
| `Value`              | `toJSON()`                                           | `T` (Set: array, Map: object)          | raw                          |
| `Pipeline`           | `tap(logger)`                                        | `this`                                 | same instance                |
| `Pipeline`           | `when(condition, step), unless(condition, step)`     | `W`                                    | step result or same instance |
| `Pipeline`           | `alt(condition, left, right)`                        | `W`                                    | step result                  |
| `Pipeline`           | `cond(cases, otherwise?)`                            | `W`                                    | step result or same instance |
| `Pipeline`           | `transform(callback)`                                | `W`                                    | new, same type               |
| `Pipeline`           | `up(calls)`                                          | `ArrayExtensions<R>`                   | other wrapper                |
| `Pipeline`           | `chain(...steps)`                                    | the last step result                   | step result                  |
| `Pipeline`           | `pipe(...steps)`                                     | `Wrapped<R>` of the last result        | other wrapper or raw         |
| `Pipeline`           | `fork(calls)`                                        | `ObjectExtensions<{ [K]: R }>`         | other wrapper                |
| `Pipeline`           | `is(predicate)`                                      | `BooleanExtensions`                    | other wrapper                |
| `Pipeline`           | `assert(predicate, error)`                           | `W`                                    | same instance or failed chain |
| `Pipeline`           | `validate(schema)`                                   | `Wrapped<InferOutput<S>>`              | other type, or failed chain  |
| `Pipeline`           | `catch(handler)`                                     | `W`                                    | same instance                |
| `Pipeline`           | `result()`                                           | `{ data, error }`                      | raw                          |
| `Pipeline`           | `whenEmpty(step), whenNotEmpty(step)`                | `W`                                    | step result or same instance |
| `Pipeline`           | `otherwise(fallback)`                                | `W`                                    | new, same type or same instance |
| `ArrayPipeline`      | `mutable()`                                          | `ArrayExtensions<T>`                   | new, same type (same instance if already mutable) |
| `ArrayPipeline`      | `immutable()`                                        | `ArrayExtensions<T>`                   | new, same type               |
| `ArrayPipeline`      | `lazy()`                                             | `ArrayLazy<T>`                         | other type: a lazy chain     |
| `ArrayLazy`          | `map, filter, take, drop, takeWhile, dropWhile`      | `ArrayLazy<U>`                         | new lazy chain, nothing runs |
| `ArrayLazy`          | `toArray()`                                          | `ArrayExtensions<T>`                   | other type, or failed chain  |
| `ArrayLazy`          | `get(), first(), find(predicate), toJSON(), [Symbol.iterator]` | `T[]`, `T \| undefined`, iterator | raw value (runs the steps) |
| `ArrayRoot`          | `toString(separator), toJson(), toXML(root, item)`   | `string`                               | raw                          |
| `ArrayRoot`          | `toObject()`                                         | `ObjectExtensions<Record<number, T>>`  | other wrapper                |
| `ArrayRoot`          | `toSet()`                                            | `Set<T>`                               | raw                |
| `ArrayPrototype`     | `map(callback)`                                      | `ArrayExtensions<U>`                   | new, same type               |
| `ArrayPrototype`     | `filter(predicate)`                                  | `ArrayExtensions<T>`                   | new, same type               |
| `ArrayPrototype`     | `push, unshift, pop, shift, splice, fill, copyWithin, reverse, sort` | `ArrayExtensions<T>` | new, same type; same instance in mutable mode |
| `ArrayExtensions`    | `of(array)` (static)                                 | `ArrayExtensions<T>`                   | new, same type               |
| `ArrayExtensions`    | `after(anchor, ...items), before(anchor, ...items)`  | `ArrayExtensions<T>`                   | new, same type; same instance in mutable mode |
| `ArrayExtensions`    | `extract(...items)` and the other array results     | `ArrayExtensions<…>`                   | new, same type               |
| `NumberRoot`         | `toString(radix), toJson()`                          | `string`                               | raw                          |
| `NumberRoot`         | `toBoolean()`                                        | `BooleanExtensions`                    | other wrapper                |
| `NumberRoot`         | `toArray()`                                          | `ArrayExtensions<number>`              | other wrapper                |
| `NumberRoot`         | `toObject()`                                         | `ObjectExtensions<{ value: number }>`  | other wrapper                |
| `NumberPrototype`    | `toFixed(digits), toPrecision(precision)`            | `StringExtensions`                     | other wrapper                |
| `NumberExtensions`   | `of(value)` (static), `clamp(min, max)`              | `NumberExtensions`                     | new, same type               |
| `NumberExtensions`   | `inRange(min, max)`                                  | `BooleanExtensions`                    | other wrapper                |
| `StringRoot`         | `toString(), toJson(), toXML(tag)`                   | `string`                               | raw                          |
| `StringRoot`         | `toNumber()`                                         | `NumberExtensions`                     | other wrapper                |
| `StringRoot`         | `toArray()`                                          | `ArrayExtensions<string>`              | other wrapper                |
| `StringPrototype`    | `trim()`                                             | `StringExtensions`                     | new, same type               |
| `StringPrototype`    | `split(separator, limit)`                            | `ArrayExtensions<string>`              | other wrapper                |
| `StringExtensions`   | `of(value)` (static), `capitalize()`                 | `StringExtensions`                     | new, same type               |
| `StringExtensions`   | `palindrome()`                                       | `BooleanExtensions`                    | other wrapper                |
| `ObjectRoot`         | `toString(separator), toJson(), toXML(root)`         | `string`                               | raw                          |
| `ObjectRoot`         | `toArray()`                                          | `ArrayExtensions<T[keyof T]>`          | other wrapper                |
| `ObjectRoot`         | `toMap()`                                            | `Map<string, T[keyof T]>`              | raw                |
| `ObjectPrototype`    | `keys()`                                             | `ArrayExtensions<string>`              | other wrapper                |
| `ObjectPrototype`    | `entries()`                                          | `ArrayExtensions<[string, T[keyof T]]>`| other wrapper                |
| `ObjectExtensions`   | `of(value)` (static)                                 | `ObjectExtensions<T>`                  | new, same type               |
| `ObjectExtensions`   | `pick(keys), omit(keys)`                             | `ObjectExtensions<Pick<T, K>>`, `ObjectExtensions<Omit<T, K>>` | new, same type |
| `SetRoot`            | `toString(separator), toJson(), toXML(root, item)`   | `string`                               | raw                          |
| `SetRoot`            | `toArray()`                                          | `ArrayExtensions<T>`                   | other wrapper                |
| `SetPrototype`       | `add(value)`                                         | `SetExtensions<T>`                     | new, same type               |
| `SetPrototype`       | `has(value)`                                         | `BooleanExtensions`                    | other wrapper                |
| `SetExtensions`      | `of(set)` (static), `filter(predicate)`              | `SetExtensions<T>`                     | new, same type               |
| `SetExtensions`      | `map(callback)`                                      | `SetExtensions<U>`                     | new, same type               |
| `MapRoot`            | `toString(separator), toJson(), toXML(root)`         | `string`                               | raw                          |
| `MapRoot`            | `toObject()`                                         | `ObjectExtensions<Record<string, V>>`  | other wrapper                |
| `MapRoot`            | `toArray()`                                          | `ArrayExtensions<[K, V]>`              | other wrapper                |
| `MapPrototype`       | `set(key, value)`                                    | `MapExtensions<K, V>`                  | new, same type               |
| `MapPrototype`       | `has(key)`                                           | `BooleanExtensions`                    | other wrapper                |
| `MapExtensions`      | `of(map)` (static), `filter(predicate)`              | `MapExtensions<K, V>`                  | new, same type               |
| `MapExtensions`      | `mapValues(callback)`                                | `MapExtensions<K, U>`                  | new, same type               |
| `ArrayBufferPrototype` | `byteLength()`                                     | `number`                               | raw                          |
| `ArrayBufferPrototype` | `slice(start, end)`                               | `ArrayBufferExtensions`                | new, same type               |
| `ArrayBufferRoot`    | `toArray()`                                          | `ArrayExtensions<number>`              | other wrapper                |
| `ArrayBufferExtensions` | `of(buffer)` (static)                             | `ArrayBufferExtensions`                | new, same type               |
| `ArrayPrototype`     | `every, some, includes`                              | `BooleanExtensions`                    | other wrapper                |
| `ArrayExtensions`    | `empty(), equal(other), same(other)`                 | `BooleanExtensions`                    | other wrapper                |
| `<T>Root`            | `[Symbol.iterator]()` (Array, String, Object, Set, Map) | `Iterator`                             | raw                          |
| `BooleanRoot`        | `toString(), toJson(), toXML(tag)`                   | `string`                               | raw                          |
| `BooleanRoot`        | `toNumber()`                                         | `NumberExtensions`                     | other wrapper                |
| `BooleanRoot`        | `toArray()`                                          | `ArrayExtensions<boolean>`             | other wrapper                |
| `BooleanExtensions`  | `of(value)` (static), `and, or, xor, not`            | `BooleanExtensions`                    | new, same type               |
| `BooleanExtensions`  | `choose(onTrue, onFalse)`                            | `Wrapped<A \| B>`                      | other wrapper or raw         |

`SetExtensions`, `MapExtensions` and `ArrayBufferExtensions` come from plugins (`collection.extend({ use: [set, map, arrayBuffer] })`, [plugins](plugins.md)).

A method that runs a callback and returns a wrapper returns a failed chain (`Failure`) when the callback throws; see [Errors](errors.md).
