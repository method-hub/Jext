# Лестница классов: пять слоёв, `self()` и `wrap()`

[English version](../en/ladder.md)

## Иерархия: у каждого типа одна и та же лестница из пяти слоёв

```mermaid
classDiagram
    direction BT
    class Value~T~ {
        +value T
        +get() T
    }
    class Pipeline~T, W~ {
        +tap(logger) this
        +when(condition, step) W
        +unless(condition, step) W
        +alt(condition, left, right) W
        +cond(cases, otherwise) W
        +transform(callback) W
        +up(calls) ArrayExtensions
        +chain(steps) unknown
        +pipe(steps) Wrapped
        +fork(calls) ObjectExtensions
        +is(predicate) BooleanExtensions
        +assert(predicate, error) W
        +catch(handler) W
        +result() Result
        +whenEmpty(step) W
        +whenNotEmpty(step) W
        +otherwise(fallback) W
        +validate(schema) Wrapped
        #self()* W
        #blank()* boolean
        #wrapAny(value)* unknown
        #failed(error) Failure
    }
    class ArrayPipeline~T~ {
        +mutable() ArrayExtensions
        +immutable() ArrayExtensions
        +lazy() ArrayLazy
        #blank() boolean
        #edit(change) ArrayExtensions
        #wrap(array, inPlace)* ArrayExtensions
    }
    class ArrayRoot~T~ {
        +toString(separator) string
        +toJson() string
        +toXML(root, item) string
        +toObject() ObjectExtensions
        +toSet() Set
    }
    class ArrayPrototype~T~ {
        +map(callback) ArrayExtensions
        +filter(predicate) ArrayExtensions
        +push(...items) ArrayExtensions
        +pop() ArrayExtensions
    }
    class ArrayExtensions~T~ {
        +of(array)$ ArrayExtensions
        +after(anchor, ...items) ArrayExtensions
        +extract(...items) ArrayExtensions
        +groupBy(selector) Map
        #self() ArrayExtensions
        #wrap(array, inPlace) ArrayExtensions
        #wrapAny(value) unknown
    }
    Pipeline --|> Value
    ArrayPipeline --|> Pipeline
    ArrayRoot --|> ArrayPipeline
    ArrayPrototype --|> ArrayRoot
    ArrayExtensions --|> ArrayPrototype
```

Снизу вверх:

| Слой            | Файл                       | Что в нём                                                                    |
| --------------- | -------------------------- | ---------------------------------------------------------------------------- |
| `Value`         | `src/Value.ts`             | Значение, `get()`, `value` и `toJSON()`                                      |
| `Pipeline`      | `src/Pipeline.ts`          | Для всех типов: условия, `tap`, `transform`, `up`, `chain`, `pipe`, `fork`, `is`, `whenEmpty`, `whenNotEmpty`, `otherwise`, `validate`, модель ошибок (`assert`, `catch`, `result`) |
| `<T>Pipeline`   | `src/<T>/<T>Pipeline.ts`   | Типизированный `wrap()`, `blank()` (что значит «пусто» для типа) и методы, которые есть только у этого типа (Array: `mutable`, `immutable`, `lazy`) |
| `<T>Root`       | `src/<T>/<T>Root.ts`       | Преобразования: `toString`, `toJson`, `toXML`, `toArray`, `toObject`…, и `[Symbol.iterator]` там, где есть элементы |
| `<T>Prototype`  | `src/<T>/<T>Prototype.ts`  | Нативные методы типа, которые возвращают обёртку                             |
| `<T>Extensions` | `src/<T>/<T>Extensions.ts` | Методы Jext; единственный конкретный класс, его и возвращает `collection()`  |

Все слои, кроме `<T>Extensions`, абстрактные. Нарисована только лестница Array; у остальных типов те же слои со
своими методами:

| Тип                   | `<T>Root`                                                  | `<T>Prototype`           | `<T>Extensions`         |
| --------------------- | ---------------------------------------------------------- | ------------------------ | ----------------------- |
| `ArrayExtensions<T>`  | `toString`, `toJson`, `toXML`, `toObject`, `toSet`         | `map`, `filter`          | `after`, `extract`      |
| `NumberExtensions`    | `toString`, `toJson`, `toBoolean`, `toArray`, `toObject`   | `toFixed`, `toPrecision` | `clamp`, `inRange`      |
| `BooleanExtensions`   | `toString`, `toJson`, `toXML`, `toNumber`, `toArray`       | — (в `Boolean.prototype` их нет) | `and`, `or`, `xor`, `not`, `choose` |
| `StringExtensions`    | `toString`, `toJson`, `toXML`, `toNumber`, `toArray`       | `trim`, `split`          | `capitalize`, `palindrome` |
| `ObjectExtensions<T>` | `toString`, `toJson`, `toXML`, `toArray`, `toMap`          | `keys`, `entries`        | `pick`, `omit`          |
| `SetExtensions<T>` ¹  | `toString`, `toJson`, `toXML`, `toArray`                   | `add`, `has`             | `map`, `filter`         |
| `MapExtensions<K, V>` ¹ | `toString`, `toJson`, `toXML`, `toObject`, `toArray`       | `set`, `has`             | `mapValues`, `filter`   |

¹ Плагин: `collection.extend({ use: [set, map] })` ([плагины](plugins.md)).

У обычных объектов нет полезных методов прототипа, поэтому `ObjectPrototype` заворачивает статические `Object.keys`
и `Object.entries`. `MapPrototype` заворачивает `has` и `set`, но не `get`: имя `get()` уже занято методом `Value`,
который завершает любую цепочку.

## Как слой создаёт следующую обёртку: `self()` и `wrap()`

Нижний слой должен вернуть конкретную обёртку (`map` в `ArrayPrototype` возвращает `ArrayExtensions<U>`), но не
может импортировать `ArrayExtensions` в рантайме: `ArrayExtensions` наследует его, импорт получился бы циклом, и в
момент объявления нижнего слоя класс был бы `undefined`. Поэтому каждый `<T>Extensions` реализует три защищённых
метода, а нижние слои вызывают их:

| Метод         | Где объявлен  | Что делает                                                                             |
| ------------- | ------------- | -------------------------------------------------------------------------------------- |
| `self()`      | `Pipeline`    | Возвращает `this` с типом конкретной обёртки `W` для `when`, `unless`, `alt`, `cond`, `chain` |
| `wrap(value)` | `<T>Pipeline` | Возвращает `new <T>Extensions(value)`; может поменять тип элементов (`wrap<U>(array: U[])`) |
| `wrapAny(value)` | `Pipeline` | Заворачивает значение любого типа, как `collection()`: для `transform` (тот же тип) и `up` (массив) |

`wrapAny` вызывает функцию `src/Abstracts/wrapAny.ts`, которой пользуется и `collection()`: она выбирает обёртку по типу
значения в рантайме. У `Pipeline` не может быть типизированного `wrap` для каждого типа (в TypeScript нет типов
высшего порядка), поэтому `transform` приводит результат к `W`, а `up` к `ArrayExtensions<R>`; типизированный
`wrap()` остаётся в `<T>Pipeline` для методов, которым он нужен. `ArrayExtensions` заворачивает массив через
`wrap()`, поэтому результат сохраняет режим записи цепочки ([ADR 0004](../../adr/ru/0004-shared-pipeline-methods.md)).

Свой `<T>Extensions` нижние слои импортируют через `import type`, который исчезает из скомпилированного кода.

```mermaid
flowchart BT
    P[Pipeline] --> V[Value]
    AP[ArrayPipeline] --> P
    AR[ArrayRoot] --> AP
    APr[ArrayPrototype] --> AR
    AE[ArrayExtensions] --> APr
    AP -. "import type" .-> AE
    APr -. "import type" .-> AE
    AR -- "toObject()" --> OE[ObjectExtensions]
    AR -- "toSet()" --> RS[["Set, raw"]]
```

Сплошные стрелки это импорты в рантайме, пунктирные только типы. Преобразования в другой тип импортируют этот тип в
рантайме (`ArrayRoot` создаёт `ObjectExtensions`, `SetRoot` создаёт `ArrayExtensions`), поэтому
типы по-прежнему образуют циклы между собой. Они безопасны, когда модуль загружается через `index.ts` или файл
`<T>Extensions`: все классы объявлены раньше, чем запустится любой метод. Если первым импортировать абстрактный
слой, например `SetRoot`, загрузка упадёт; `tests/Feature/Imports` проверяет, что каждый `<T>Extensions` работает
как первый импорт.

По шагам, `collection([3, 1, 2]).filter((n) => n > 1)`:

1. `collection()` видит массив и возвращает `new ArrayExtensions([3, 1, 2])`; массив не копируется.
2. `filter` живёт в `ArrayPrototype`. `this.value.filter(predicate)` строит новый массив `[3, 2]`.
3. `this.wrap([3, 2])` выполняет реализацию из `ArrayExtensions`: `new ArrayExtensions([3, 2])`.
4. Исходный `[3, 1, 2]` не тронут, цепочка продолжается на новой обёртке.
