# Преобразования и переходы между типами

[English version](../en/conversions.md)

## Преобразования (`<T>Root`) и XML-сериализатор

| Метод                  | Array                     | Number                | String               | Object               | Set                  | Map                         | Boolean          |
| ---------------------- | ------------------------- | --------------------- | -------------------- | -------------------- | -------------------- | --------------------------- | ---------------- |
| `toString(…)`          | join, `', '`              | основание, 10         | сама строка          | `key: value`, `', '` | join, `', '`         | `key: value`, `', '`        | `'true'`         |
| `toJson()`             | `JSON.stringify`          | `JSON.stringify`      | строка в кавычках    | `JSON.stringify`     | как массив           | как объект                  | `'true'`         |
| `toJSON()`             | сам массив                | само число            | сама строка          | сам объект           | массив               | обычный объект              | сам boolean      |
| `toXML(…)`             | `<items><item>`           | —                     | `<value>`            | `<object><key>`      | `<items><item>`      | `<map><key>`                | `<value>`        |
| `toArray()`            | —                         | `[value]`             | символы              | значения             | значения             | пары `[key, value]`         | `[value]`        |
| `toObject()`           | `{ 0: a, 1: b }`          | `{ value }`           | —                    | —                    | —                    | свойства `String(key)`      | —                |
| `[Symbol.iterator]`    | элементы                  | —                     | кодовые точки        | пары `[key, value]`  | значения             | пары `[key, value]`         | —                |
| другое                 | `toSet()`                 | `toBoolean()`         | `toNumber()`         | `toMap()`            | —                    | —                           | `toNumber()`     |

Текст возвращается сырым, как и `Set` из `toSet()` и `Map` из `toMap()`: их обёртки это [плагины](plugins.md).
Массивы, объекты, числа и boolean приходят обёртками, так что цепочка продолжается. `toJSON()` позволяет передать обёртку прямо в `JSON.stringify`, а итератор в `for…of` и spread:

```ts
collection(['a', 'b']).toObject().entries().map(([key, item]) => `${key}=${item}`).get(); // ['0=a', '1=b']
collection([1, 1, 2]).toSet(); // Set { 1, 2 }: сырой Set, конец цепочки
JSON.stringify({ tags: app(new Set(['a'])) }); // '{"tags":["a"]}', app = collection.extend({ use: [set] })
```

Детали, которые легко упустить:

- `JSON.stringify` пишет `Set` и `Map` как `{}`, поэтому `SetRoot.toJson()` пишет значения массивом, а
  `MapRoot.toJson()` пишет пары объектом.
- `MapRoot.toJson()`, `toObject()` и `toXML()` превращают ключи в текст через `String(key)`. Ключи `1` и `'1'`
  становятся одним свойством, побеждает более поздняя пара.
- `StringRoot.toNumber()` даёт `NaN` для пустой строки или строки из пробелов, в отличие от `Number('')`, который
  даёт `0`.
- `StringRoot.toArray()` делит строку по кодовым точкам, поэтому эмодзи остаётся одним элементом.
- `NumberRoot.toJson()` пишет `NaN` и `Infinity` как `null`, как и `JSON.stringify`.

`toXML` использует `toXml(name, value, item)` из `src/utils.ts`; зависимости для XML у пакета нет.

```mermaid
flowchart TD
    X["toXml(name, value, item)"] --> N{name valid?}
    N -- no --> T[throw TypeError]
    N -- yes --> E{"null or undefined?"}
    E -- yes --> EM["#lt;name/#gt;"]
    E -- no --> K{kind of value}
    K -- "array, Set" --> I["#lt;name#gt; + toXml(item, element) for each + #lt;/name#gt;"]
    K -- "object, Map" --> O["#lt;name#gt; + toXml(key, element) for each key + #lt;/name#gt;"]
    K -- primitive --> P["#lt;name#gt;escaped text#lt;/name#gt;"]
```

- Допустимое имя начинается с буквы или `_` и состоит из букв, цифр, `_`, `-` и `.`. Ключ вроде `'first name'` или
  `1` бросает `TypeError`: сериализатор не придумывает имена сам.
- `& < > " '` экранируются. XML-декларация не добавляется.

```ts
collection([{ id: 1 }]).toXML('users', 'user'); // '<users><user><id>1</id></user></users>'
```

## Переходы между типами

```mermaid
flowchart LR
    AE["ArrayExtensions"]
    NE["NumberExtensions"]
    SE["StringExtensions"]
    OE["ObjectExtensions"]
    STE["SetExtensions (plugin)"]
    ME["MapExtensions (plugin)"]
    BE["BooleanExtensions"]
    ANY["any wrapper"]
    R[["raw value<br/>(end of chain)"]]
    AE -- toObject --> OE
    AE -- toSet --> R
    NE -- "toArray, up" --> AE
    NE -- toObject --> OE
    NE -- "toFixed, toPrecision" --> SE
    SE -- "toArray, split, up" --> AE
    SE -- toNumber --> NE
    OE -- "toArray, keys, entries, up" --> AE
    OE -- toMap --> R
    STE -- "toArray, up" --> AE
    ME -- "toArray, up" --> AE
    ME -- toObject --> OE
    NE -- toBoolean --> BE
    BE -- toNumber --> NE
    BE -- toArray --> AE
    BE -- choose --> ANY
    AE & NE & SE & OE & STE & ME -- "is, every, has, inRange, …" --> BE
    AE & NE & SE & OE & STE & ME & BE -- fork --> OE
    AE & NE & SE & OE & STE & ME & BE -- pipe --> ANY
    AE & NE & SE & OE & STE & ME & BE -- "get, toString, toJson, toXML, result, …" --> R
```

## Смена типа внутри цепочки: `pipe`, `fork`, `is`

`pipe(...steps)` принимает от одной до восьми обычных функций: из этого пакета, из lodash или свои. Каждая получает
предыдущий результат, а последний результат получает ту обёртку, которую дал бы ему `collection()` (какую именно,
говорит тип `Wrapped<R>` в `src/Abstracts/Wrapped.ts`). Значение не копируется, поэтому функции не должны его менять.

```ts
const sum = (list: number[]) => list.reduce((total, n) => total + n, 0);

collection([1, 2, 3, 4])
    .pipe((list) => list.filter((n) => n % 2 === 0), sum) // NumberExtensions
    .clamp(0, 5)
    .get(); // 5
```

`fork({ name: callback })` это `up` с именами: `ObjectExtensions`, поля которого сохраняют типы своих callback'ов.
`is(predicate)` отвечает на вопрос обёрткой `BooleanExtensions`, которая продолжается через `and`, `or`, `not` или
`choose`:

```ts
collection(orders)
    .fork({ count: (list) => list.length, total: (list) => sum(list.map((order) => order.price)) })
    .is((summary) => summary.total > 100)
    .choose('big', 'small')
    .get(); // 'big' или 'small'
```

Обёртка это объект, а объект всегда истинный. `if (collection(list).is(isEmpty))` всегда `true`, даже для пустого
списка; сначала прочитайте boolean через `get()`:

```ts
if (collection(list).is((items) => items.length > 0)) { … }       // всегда true
if (collection(list).is((items) => items.length > 0).get()) { … } // правильно
```

Каждый тип также возвращает новые экземпляры себя (`map`, `filter`, `after`, `clamp`, `trim`, `pick`, `add`, `set`,
`mapValues`, `transform`, `otherwise`…), см. [таблицу возвращаемых значений](returns.md).
