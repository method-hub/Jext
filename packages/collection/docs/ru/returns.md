# Таблица возвращаемых значений

[English version](../en/returns.md)

Виды: **новый, тот же тип** — новый экземпляр той же обёртки; **тот же экземпляр** — `this`; **другая обёртка** —
другой `*Extensions`; **сырое** — обычное значение.

| Класс                | Метод                                                | Возвращает                             | Вид                          |
| -------------------- | ---------------------------------------------------- | -------------------------------------- | ---------------------------- |
| `Value`              | `get(), value`                                       | `T`                                    | сырое                        |
| `Value`              | `toJSON()`                                           | `T` (Set: массив, Map: объект)         | сырое                        |
| `Pipeline`           | `tap(logger)`                                        | `this`                                 | тот же экземпляр             |
| `Pipeline`           | `when(condition, step), unless(condition, step)`     | `W`                                    | результат шага или тот же экземпляр |
| `Pipeline`           | `alt(condition, left, right)`                        | `W`                                    | результат шага               |
| `Pipeline`           | `cond(cases, otherwise?)`                            | `W`                                    | результат шага или тот же экземпляр |
| `Pipeline`           | `transform(callback)`                                | `W`                                    | новый, тот же тип            |
| `Pipeline`           | `up(calls)`                                          | `ArrayExtensions<R>`                   | другая обёртка               |
| `Pipeline`           | `chain(...steps)`                                    | результат последнего шага              | результат шага               |
| `Pipeline`           | `pipe(...steps)`                                     | `Wrapped<R>` последнего результата     | другая обёртка или сырое     |
| `Pipeline`           | `fork(calls)`                                        | `ObjectExtensions<{ [K]: R }>`         | другая обёртка               |
| `Pipeline`           | `is(predicate)`                                      | `BooleanExtensions`                    | другая обёртка               |
| `Pipeline`           | `assert(predicate, error)`                           | `W`                                    | тот же экземпляр или упавшая цепочка |
| `Pipeline`           | `validate(schema)`                                   | `Wrapped<InferOutput<S>>`              | другой тип или упавшая цепочка |
| `Pipeline`           | `catch(handler)`                                     | `W`                                    | тот же экземпляр             |
| `Pipeline`           | `result()`                                           | `{ data, error }`                      | сырое                        |
| `Pipeline`           | `whenEmpty(step), whenNotEmpty(step)`                | `W`                                    | результат шага или тот же экземпляр |
| `Pipeline`           | `otherwise(fallback)`                                | `W`                                    | новый, тот же тип или тот же экземпляр |
| `ArrayPipeline`      | `mutable()`                                          | `ArrayExtensions<T>`                   | новый, тот же тип (тот же экземпляр, если уже mutable) |
| `ArrayPipeline`      | `immutable()`                                        | `ArrayExtensions<T>`                   | новый, тот же тип            |
| `ArrayPipeline`      | `lazy()`                                             | `ArrayLazy<T>`                         | другой тип: ленивая цепочка  |
| `ArrayLazy`          | `map, filter, take, drop, takeWhile, dropWhile`      | `ArrayLazy<U>`                         | новая ленивая цепочка, ничего не выполняется |
| `ArrayLazy`          | `toArray()`                                          | `ArrayExtensions<T>`                   | другой тип или упавшая цепочка |
| `ArrayLazy`          | `get(), first(), find(predicate), toJSON(), [Symbol.iterator]` | `T[]`, `T \| undefined`, итератор | сырое значение (выполняет шаги) |
| `ArrayRoot`          | `toString(separator), toJson(), toXML(root, item)`   | `string`                               | сырое                        |
| `ArrayRoot`          | `toObject()`                                         | `ObjectExtensions<Record<number, T>>`  | другая обёртка               |
| `ArrayRoot`          | `toSet()`                                            | `Set<T>`                               | сырое               |
| `ArrayPrototype`     | `map(callback)`                                      | `ArrayExtensions<U>`                   | новый, тот же тип            |
| `ArrayPrototype`     | `filter(predicate)`                                  | `ArrayExtensions<T>`                   | новый, тот же тип            |
| `ArrayPrototype`     | `push, unshift, pop, shift, splice, fill, copyWithin, reverse, sort` | `ArrayExtensions<T>` | новый, тот же тип; тот же экземпляр в режиме mutable |
| `ArrayExtensions`    | `of(array)` (static)                                 | `ArrayExtensions<T>`                   | новый, тот же тип            |
| `ArrayExtensions`    | `after(anchor, ...items), before(anchor, ...items)`  | `ArrayExtensions<T>`                   | новый, тот же тип; тот же экземпляр в режиме mutable |
| `ArrayExtensions`    | `extract(...items)` и другие методы с массивом в результате     | `ArrayExtensions<…>`                   | новый, тот же тип            |
| `NumberRoot`         | `toString(radix), toJson()`                          | `string`                               | сырое                        |
| `NumberRoot`         | `toBoolean()`                                        | `BooleanExtensions`                    | другая обёртка               |
| `NumberRoot`         | `toArray()`                                          | `ArrayExtensions<number>`              | другая обёртка               |
| `NumberRoot`         | `toObject()`                                         | `ObjectExtensions<{ value: number }>`  | другая обёртка               |
| `NumberPrototype`    | `toFixed(digits), toPrecision(precision)`            | `StringExtensions`                     | другая обёртка               |
| `NumberExtensions`   | `of(value)` (static), `clamp(min, max)`              | `NumberExtensions`                     | новый, тот же тип            |
| `NumberExtensions`   | `inRange(min, max)`                                  | `BooleanExtensions`                    | другая обёртка               |
| `StringRoot`         | `toString(), toJson(), toXML(tag)`                   | `string`                               | сырое                        |
| `StringRoot`         | `toNumber()`                                         | `NumberExtensions`                     | другая обёртка               |
| `StringRoot`         | `toArray()`                                          | `ArrayExtensions<string>`              | другая обёртка               |
| `StringPrototype`    | `trim()`                                             | `StringExtensions`                     | новый, тот же тип            |
| `StringPrototype`    | `split(separator, limit)`                            | `ArrayExtensions<string>`              | другая обёртка               |
| `StringExtensions`   | `of(value)` (static), `capitalize()`                 | `StringExtensions`                     | новый, тот же тип            |
| `StringExtensions`   | `palindrome()`                                       | `BooleanExtensions`                    | другая обёртка               |
| `ObjectRoot`         | `toString(separator), toJson(), toXML(root)`         | `string`                               | сырое                        |
| `ObjectRoot`         | `toArray()`                                          | `ArrayExtensions<T[keyof T]>`          | другая обёртка               |
| `ObjectRoot`         | `toMap()`                                            | `Map<string, T[keyof T]>`              | сырое               |
| `ObjectPrototype`    | `keys()`                                             | `ArrayExtensions<string>`              | другая обёртка               |
| `ObjectPrototype`    | `entries()`                                          | `ArrayExtensions<[string, T[keyof T]]>`| другая обёртка               |
| `ObjectExtensions`   | `of(value)` (static)                                 | `ObjectExtensions<T>`                  | новый, тот же тип            |
| `ObjectExtensions`   | `pick(keys), omit(keys)`                             | `ObjectExtensions<Pick<T, K>>`, `ObjectExtensions<Omit<T, K>>` | новый, тот же тип |
| `SetRoot`            | `toString(separator), toJson(), toXML(root, item)`   | `string`                               | сырое                        |
| `SetRoot`            | `toArray()`                                          | `ArrayExtensions<T>`                   | другая обёртка               |
| `SetPrototype`       | `add(value)`                                         | `SetExtensions<T>`                     | новый, тот же тип            |
| `SetPrototype`       | `has(value)`                                         | `BooleanExtensions`                    | другая обёртка               |
| `SetExtensions`      | `of(set)` (static), `filter(predicate)`              | `SetExtensions<T>`                     | новый, тот же тип            |
| `SetExtensions`      | `map(callback)`                                      | `SetExtensions<U>`                     | новый, тот же тип            |
| `MapRoot`            | `toString(separator), toJson(), toXML(root)`         | `string`                               | сырое                        |
| `MapRoot`            | `toObject()`                                         | `ObjectExtensions<Record<string, V>>`  | другая обёртка               |
| `MapRoot`            | `toArray()`                                          | `ArrayExtensions<[K, V]>`              | другая обёртка               |
| `MapPrototype`       | `set(key, value)`                                    | `MapExtensions<K, V>`                  | новый, тот же тип            |
| `MapPrototype`       | `has(key)`                                           | `BooleanExtensions`                    | другая обёртка               |
| `MapExtensions`      | `of(map)` (static), `filter(predicate)`              | `MapExtensions<K, V>`                  | новый, тот же тип            |
| `MapExtensions`      | `mapValues(callback)`                                | `MapExtensions<K, U>`                  | новый, тот же тип            |
| `ArrayBufferPrototype` | `byteLength()`                                     | `number`                               | сырое                        |
| `ArrayBufferPrototype` | `slice(start, end)`                               | `ArrayBufferExtensions`                | новый, тот же тип            |
| `ArrayBufferRoot`    | `toArray()`                                          | `ArrayExtensions<number>`              | другая обёртка               |
| `ArrayBufferExtensions` | `of(buffer)` (static)                             | `ArrayBufferExtensions`                | новый, тот же тип            |
| `ArrayPrototype`     | `every, some, includes`                              | `BooleanExtensions`                    | другая обёртка               |
| `ArrayExtensions`    | `empty(), equal(other), same(other)`                 | `BooleanExtensions`                    | другая обёртка               |
| `<T>Root`            | `[Symbol.iterator]()` (Array, String, Object, Set, Map) | `Iterator`                             | сырое                        |
| `BooleanRoot`        | `toString(), toJson(), toXML(tag)`                   | `string`                               | сырое                        |
| `BooleanRoot`        | `toNumber()`                                         | `NumberExtensions`                     | другая обёртка               |
| `BooleanRoot`        | `toArray()`                                          | `ArrayExtensions<boolean>`             | другая обёртка               |
| `BooleanExtensions`  | `of(value)` (static), `and, or, xor, not`            | `BooleanExtensions`                    | новый, тот же тип            |
| `BooleanExtensions`  | `choose(onTrue, onFalse)`                            | `Wrapped<A \| B>`                      | другая обёртка или сырое     |

`SetExtensions`, `MapExtensions` и `ArrayBufferExtensions` приходят из плагинов (`collection.extend({ use: [set, map, arrayBuffer] })`, [плагины](plugins.md)).

Метод, который вызывает колбэк и возвращает обёртку, возвращает упавшую цепочку (`Failure`), если колбэк бросил исключение; см. [Ошибки](errors.md).
