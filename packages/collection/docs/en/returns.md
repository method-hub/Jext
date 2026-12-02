# Method return table

[Русская версия](../ru/returns.md)

Kinds: **new, same type** — a new instance of the same wrapper; **same instance** — `this`; **other wrapper** —
another `*Extensions`; **raw** — a plain value.

| Class                | Method                                               | Returns                                | Kind                         |
| -------------------- | ---------------------------------------------------- | -------------------------------------- | ---------------------------- |
| `Value`              | `get(), value`                                       | `T`                                    | raw                          |
| `Pipeline`           | `tap(logger)`                                        | `this`                                 | same instance                |
| `Pipeline`           | `when(condition, step), unless(condition, step)`     | `W`                                    | step result or same instance |
| `Pipeline`           | `alt(condition, left, right)`                        | `W`                                    | step result                  |
| `Pipeline`           | `cond(cases, otherwise?)`                            | `W`                                    | step result or same instance |
| `ArrayPipeline`      | `mutable()`                                          | `ArrayExtensions<T>`                   | new, same type (same instance if already mutable) |
| `ArrayPipeline`      | `immutable()`                                        | `ArrayExtensions<T>`                   | new, same type               |
| `ArrayPipeline`      | `transform(callback)`                                | `ArrayExtensions<R>`                   | new, same type               |
| `ArrayPipeline`      | `up(calls)`                                          | `ArrayExtensions<R>`                   | new, same type               |
| `ArrayPipeline`      | `chain(callback)`                                    | `ArrayExtensions<R>`                   | callback result              |
| `ArrayRoot`          | `toString(separator), toJson(), toXML(root, item)`   | `string`                               | raw                          |
| `ArrayRoot`          | `toObject()`                                         | `ObjectExtensions<Record<number, T>>`  | other wrapper                |
| `ArrayRoot`          | `toSet()`                                            | `SetExtensions<T>`                     | other wrapper                |
| `ArrayPrototype`     | `map(callback)`                                      | `ArrayExtensions<U>`                   | new, same type               |
| `ArrayPrototype`     | `filter(predicate)`                                  | `ArrayExtensions<T>`                   | new, same type               |
| `ArrayPrototype`     | `push, unshift, pop, shift, splice, fill, copyWithin, reverse, sort` | `ArrayExtensions<T>` | new, same type; same instance in mutable mode |
| `ArrayExtensions`    | `of(array)` (static)                                 | `ArrayExtensions<T>`                   | new, same type               |
| `ArrayExtensions`    | `after(anchor, ...items), before(anchor, ...items)`  | `ArrayExtensions<T>`                   | new, same type; same instance in mutable mode |
| `ArrayExtensions`    | `extract(...items)` and the other array results     | `ArrayExtensions<…>`                   | new, same type               |
| `NumberPipeline`     | `transform(callback)`                                | `NumberExtensions`                     | new, same type               |
| `NumberPipeline`     | `chain(callback)`                                    | `NumberExtensions`                     | callback result              |
| `NumberPipeline`     | `up(calls)`                                          | `ArrayExtensions<R>`                   | other wrapper                |
| `NumberRoot`         | `toString(radix), toJson()`                          | `string`                               | raw                          |
| `NumberRoot`         | `toBoolean()`                                        | `boolean`                              | raw                          |
| `NumberRoot`         | `toArray()`                                          | `ArrayExtensions<number>`              | other wrapper                |
| `NumberRoot`         | `toObject()`                                         | `ObjectExtensions<{ value: number }>`  | other wrapper                |
| `NumberPrototype`    | `toFixed(digits), toPrecision(precision)`            | `StringExtensions`                     | other wrapper                |
| `NumberExtensions`   | `of(value)` (static), `clamp(min, max)`              | `NumberExtensions`                     | new, same type               |
| `NumberExtensions`   | `inRange(min, max)`                                  | `boolean`                              | raw                          |
| `StringPipeline`     | `transform(callback)`                                | `StringExtensions`                     | new, same type               |
| `StringPipeline`     | `chain(callback)`                                    | `StringExtensions`                     | callback result              |
| `StringPipeline`     | `up(calls)`                                          | `ArrayExtensions<R>`                   | other wrapper                |
| `StringRoot`         | `toString(), toJson(), toXML(tag)`                   | `string`                               | raw                          |
| `StringRoot`         | `toNumber()`                                         | `NumberExtensions`                     | other wrapper                |
| `StringRoot`         | `toArray()`                                          | `ArrayExtensions<string>`              | other wrapper                |
| `StringPrototype`    | `trim()`                                             | `StringExtensions`                     | new, same type               |
| `StringPrototype`    | `split(separator, limit)`                            | `ArrayExtensions<string>`              | other wrapper                |
| `StringExtensions`   | `of(value)` (static), `capitalize()`                 | `StringExtensions`                     | new, same type               |
| `StringExtensions`   | `palindrome()`                                       | `boolean`                              | raw                          |
| `ObjectPipeline`     | `transform(callback)`                                | `ObjectExtensions<R>`                  | new, same type               |
| `ObjectPipeline`     | `chain(callback)`                                    | `ObjectExtensions<R>`                  | callback result              |
| `ObjectPipeline`     | `up(calls)`                                          | `ArrayExtensions<R>`                   | other wrapper                |
| `ObjectRoot`         | `toString(separator), toJson(), toXML(root)`         | `string`                               | raw                          |
| `ObjectRoot`         | `toArray()`                                          | `ArrayExtensions<T[keyof T]>`          | other wrapper                |
| `ObjectRoot`         | `toMap()`                                            | `MapExtensions<string, T[keyof T]>`    | other wrapper                |
| `ObjectPrototype`    | `keys()`                                             | `ArrayExtensions<string>`              | other wrapper                |
| `ObjectPrototype`    | `entries()`                                          | `ArrayExtensions<[string, T[keyof T]]>`| other wrapper                |
| `ObjectExtensions`   | `of(value)` (static)                                 | `ObjectExtensions<T>`                  | new, same type               |
| `ObjectExtensions`   | `pick(keys), omit(keys)`                             | `ObjectExtensions<Pick<T, K>>`, `ObjectExtensions<Omit<T, K>>` | new, same type |
| `SetPipeline`        | `transform(callback)`                                | `SetExtensions<R>`                     | new, same type               |
| `SetPipeline`        | `chain(callback)`                                    | `SetExtensions<R>`                     | callback result              |
| `SetPipeline`        | `up(calls)`                                          | `ArrayExtensions<R>`                   | other wrapper                |
| `SetRoot`            | `toString(separator), toJson(), toXML(root, item)`   | `string`                               | raw                          |
| `SetRoot`            | `toArray()`                                          | `ArrayExtensions<T>`                   | other wrapper                |
| `SetPrototype`       | `add(value)`                                         | `SetExtensions<T>`                     | new, same type               |
| `SetPrototype`       | `has(value)`                                         | `boolean`                              | raw                          |
| `SetExtensions`      | `of(set)` (static), `filter(predicate)`              | `SetExtensions<T>`                     | new, same type               |
| `SetExtensions`      | `map(callback)`                                      | `SetExtensions<U>`                     | new, same type               |
| `MapPipeline`        | `transform(callback)`                                | `MapExtensions<RK, RV>`                | new, same type               |
| `MapPipeline`        | `chain(callback)`                                    | `MapExtensions<RK, RV>`                | callback result              |
| `MapPipeline`        | `up(calls)`                                          | `ArrayExtensions<R>`                   | other wrapper                |
| `MapRoot`            | `toString(separator), toJson(), toXML(root)`         | `string`                               | raw                          |
| `MapRoot`            | `toObject()`                                         | `ObjectExtensions<Record<string, V>>`  | other wrapper                |
| `MapRoot`            | `toArray()`                                          | `ArrayExtensions<[K, V]>`              | other wrapper                |
| `MapPrototype`       | `set(key, value)`                                    | `MapExtensions<K, V>`                  | new, same type               |
| `MapPrototype`       | `has(key)`                                           | `boolean`                              | raw                          |
| `MapExtensions`      | `of(map)` (static), `filter(predicate)`              | `MapExtensions<K, V>`                  | new, same type               |
| `MapExtensions`      | `mapValues(callback)`                                | `MapExtensions<K, U>`                  | new, same type               |
