# Таблица возвращаемых значений

[English version](../en/returns.md)

Виды: **новый, тот же тип** — новый экземпляр той же обёртки; **тот же экземпляр** — `this`; **другая обёртка** —
другой `*Extensions`; **сырое** — обычное значение.

| Класс                | Метод                                                | Возвращает                             | Вид                          |
| -------------------- | ---------------------------------------------------- | -------------------------------------- | ---------------------------- |
| `Value`              | `get(), value`                                       | `T`                                    | сырое                        |
| `Pipeline`           | `tap(logger)`                                        | `this`                                 | тот же экземпляр             |
| `Pipeline`           | `when(condition, step), unless(condition, step)`     | `W`                                    | результат шага или тот же экземпляр |
| `Pipeline`           | `alt(condition, left, right)`                        | `W`                                    | результат шага               |
| `Pipeline`           | `cond(cases, otherwise?)`                            | `W`                                    | результат шага или тот же экземпляр |
| `ArrayPipeline`      | `mutable()`                                          | `ArrayExtensions<T>`                   | новый, тот же тип (тот же экземпляр, если уже mutable) |
| `ArrayPipeline`      | `immutable()`                                        | `ArrayExtensions<T>`                   | новый, тот же тип            |
| `ArrayPipeline`      | `transform(callback)`                                | `ArrayExtensions<R>`                   | новый, тот же тип            |
| `ArrayPipeline`      | `up(calls)`                                          | `ArrayExtensions<R>`                   | новый, тот же тип            |
| `ArrayPipeline`      | `chain(callback)`                                    | `ArrayExtensions<R>`                   | результат callback'а         |
| `ArrayRoot`          | `toString(separator), toJson(), toXML(root, item)`   | `string`                               | сырое                        |
| `ArrayRoot`          | `toObject()`                                         | `ObjectExtensions<Record<number, T>>`  | другая обёртка               |
| `ArrayRoot`          | `toSet()`                                            | `SetExtensions<T>`                     | другая обёртка               |
| `ArrayPrototype`     | `map(callback)`                                      | `ArrayExtensions<U>`                   | новый, тот же тип            |
| `ArrayPrototype`     | `filter(predicate)`                                  | `ArrayExtensions<T>`                   | новый, тот же тип            |
| `ArrayPrototype`     | `push, unshift, pop, shift, splice, fill, copyWithin, reverse, sort` | `ArrayExtensions<T>` | новый, тот же тип; тот же экземпляр в режиме mutable |
| `ArrayExtensions`    | `of(array)` (static)                                 | `ArrayExtensions<T>`                   | новый, тот же тип            |
| `ArrayExtensions`    | `after(anchor, ...items), before(anchor, ...items)`  | `ArrayExtensions<T>`                   | новый, тот же тип; тот же экземпляр в режиме mutable |
| `ArrayExtensions`    | `extract(...items)` и другие методы с массивом в результате     | `ArrayExtensions<…>`                   | новый, тот же тип            |
| `NumberPipeline`     | `transform(callback)`                                | `NumberExtensions`                     | новый, тот же тип            |
| `NumberPipeline`     | `chain(callback)`                                    | `NumberExtensions`                     | результат callback'а         |
| `NumberPipeline`     | `up(calls)`                                          | `ArrayExtensions<R>`                   | другая обёртка               |
| `NumberRoot`         | `toString(radix), toJson()`                          | `string`                               | сырое                        |
| `NumberRoot`         | `toBoolean()`                                        | `boolean`                              | сырое                        |
| `NumberRoot`         | `toArray()`                                          | `ArrayExtensions<number>`              | другая обёртка               |
| `NumberRoot`         | `toObject()`                                         | `ObjectExtensions<{ value: number }>`  | другая обёртка               |
| `NumberPrototype`    | `toFixed(digits), toPrecision(precision)`            | `StringExtensions`                     | другая обёртка               |
| `NumberExtensions`   | `of(value)` (static), `clamp(min, max)`              | `NumberExtensions`                     | новый, тот же тип            |
| `NumberExtensions`   | `inRange(min, max)`                                  | `boolean`                              | сырое                        |
| `StringPipeline`     | `transform(callback)`                                | `StringExtensions`                     | новый, тот же тип            |
| `StringPipeline`     | `chain(callback)`                                    | `StringExtensions`                     | результат callback'а         |
| `StringPipeline`     | `up(calls)`                                          | `ArrayExtensions<R>`                   | другая обёртка               |
| `StringRoot`         | `toString(), toJson(), toXML(tag)`                   | `string`                               | сырое                        |
| `StringRoot`         | `toNumber()`                                         | `NumberExtensions`                     | другая обёртка               |
| `StringRoot`         | `toArray()`                                          | `ArrayExtensions<string>`              | другая обёртка               |
| `StringPrototype`    | `trim()`                                             | `StringExtensions`                     | новый, тот же тип            |
| `StringPrototype`    | `split(separator, limit)`                            | `ArrayExtensions<string>`              | другая обёртка               |
| `StringExtensions`   | `of(value)` (static), `capitalize()`                 | `StringExtensions`                     | новый, тот же тип            |
| `StringExtensions`   | `palindrome()`                                       | `boolean`                              | сырое                        |
| `ObjectPipeline`     | `transform(callback)`                                | `ObjectExtensions<R>`                  | новый, тот же тип            |
| `ObjectPipeline`     | `chain(callback)`                                    | `ObjectExtensions<R>`                  | результат callback'а         |
| `ObjectPipeline`     | `up(calls)`                                          | `ArrayExtensions<R>`                   | другая обёртка               |
| `ObjectRoot`         | `toString(separator), toJson(), toXML(root)`         | `string`                               | сырое                        |
| `ObjectRoot`         | `toArray()`                                          | `ArrayExtensions<T[keyof T]>`          | другая обёртка               |
| `ObjectRoot`         | `toMap()`                                            | `MapExtensions<string, T[keyof T]>`    | другая обёртка               |
| `ObjectPrototype`    | `keys()`                                             | `ArrayExtensions<string>`              | другая обёртка               |
| `ObjectPrototype`    | `entries()`                                          | `ArrayExtensions<[string, T[keyof T]]>`| другая обёртка               |
| `ObjectExtensions`   | `of(value)` (static)                                 | `ObjectExtensions<T>`                  | новый, тот же тип            |
| `ObjectExtensions`   | `pick(keys), omit(keys)`                             | `ObjectExtensions<Pick<T, K>>`, `ObjectExtensions<Omit<T, K>>` | новый, тот же тип |
| `SetPipeline`        | `transform(callback)`                                | `SetExtensions<R>`                     | новый, тот же тип            |
| `SetPipeline`        | `chain(callback)`                                    | `SetExtensions<R>`                     | результат callback'а         |
| `SetPipeline`        | `up(calls)`                                          | `ArrayExtensions<R>`                   | другая обёртка               |
| `SetRoot`            | `toString(separator), toJson(), toXML(root, item)`   | `string`                               | сырое                        |
| `SetRoot`            | `toArray()`                                          | `ArrayExtensions<T>`                   | другая обёртка               |
| `SetPrototype`       | `add(value)`                                         | `SetExtensions<T>`                     | новый, тот же тип            |
| `SetPrototype`       | `has(value)`                                         | `boolean`                              | сырое                        |
| `SetExtensions`      | `of(set)` (static), `filter(predicate)`              | `SetExtensions<T>`                     | новый, тот же тип            |
| `SetExtensions`      | `map(callback)`                                      | `SetExtensions<U>`                     | новый, тот же тип            |
| `MapPipeline`        | `transform(callback)`                                | `MapExtensions<RK, RV>`                | новый, тот же тип            |
| `MapPipeline`        | `chain(callback)`                                    | `MapExtensions<RK, RV>`                | результат callback'а         |
| `MapPipeline`        | `up(calls)`                                          | `ArrayExtensions<R>`                   | другая обёртка               |
| `MapRoot`            | `toString(separator), toJson(), toXML(root)`         | `string`                               | сырое                        |
| `MapRoot`            | `toObject()`                                         | `ObjectExtensions<Record<string, V>>`  | другая обёртка               |
| `MapRoot`            | `toArray()`                                          | `ArrayExtensions<[K, V]>`              | другая обёртка               |
| `MapPrototype`       | `set(key, value)`                                    | `MapExtensions<K, V>`                  | новый, тот же тип            |
| `MapPrototype`       | `has(key)`                                           | `boolean`                              | сырое                        |
| `MapExtensions`      | `of(map)` (static), `filter(predicate)`              | `MapExtensions<K, V>`                  | новый, тот же тип            |
| `MapExtensions`      | `mapValues(callback)`                                | `MapExtensions<K, U>`                  | новый, тот же тип            |
