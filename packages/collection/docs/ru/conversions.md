# Преобразования и переходы между типами

[English version](../en/conversions.md)

## Преобразования (`<T>Root`) и XML-сериализатор

| Метод                  | Array                     | Number                | String               | Object               | Set                  | Map                         |
| ---------------------- | ------------------------- | --------------------- | -------------------- | -------------------- | -------------------- | --------------------------- |
| `toString(…)`          | join, `', '`              | основание, 10         | сама строка          | `key: value`, `', '` | join, `', '`         | `key: value`, `', '`        |
| `toJson()`             | `JSON.stringify`          | `JSON.stringify`      | строка в кавычках    | `JSON.stringify`     | как массив           | как объект                  |
| `toXML(…)`             | `<items><item>`           | —                     | `<value>`            | `<object><key>`      | `<items><item>`      | `<map><key>`                |
| `toArray()`            | —                         | `[value]`             | символы              | значения             | значения             | пары `[key, value]`         |
| `toObject()`           | `{ 0: a, 1: b }`          | `{ value }`           | —                    | —                    | —                    | свойства `String(key)`      |
| другое                 | `toSet()`                 | `toBoolean()`         | `toNumber()`         | `toMap()`            | —                    | —                           |

Текст и boolean возвращаются сырыми; массивы, объекты, Set и Map приходят обёртками, так что цепочка продолжается:

```ts
collection(['a', 'b']).toObject().toMap().toArray().map(([key, item]) => `${key}=${item}`).get(); // ['0=a', '1=b']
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
    STE["SetExtensions"]
    ME["MapExtensions"]
    R[["raw value<br/>(end of chain)"]]
    AE -- toObject --> OE
    AE -- toSet --> STE
    NE -- "toArray, up" --> AE
    NE -- toObject --> OE
    NE -- "toFixed, toPrecision" --> SE
    SE -- "toArray, split, up" --> AE
    SE -- toNumber --> NE
    OE -- "toArray, keys, entries, up" --> AE
    OE -- toMap --> ME
    STE -- "toArray, up" --> AE
    ME -- "toArray, up" --> AE
    ME -- toObject --> OE
    AE & NE & SE & OE & STE & ME -- "get, toString, toJson, toXML, …" --> R
```

Каждый тип также возвращает новые экземпляры себя (`map`, `filter`, `after`, `clamp`, `trim`, `pick`, `add`, `set`,
`mapValues`, `transform`, `chain`…), см. [таблицу возвращаемых значений](returns.md).
