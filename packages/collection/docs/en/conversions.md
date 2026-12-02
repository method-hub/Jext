# Conversions and transitions between types

[Русская версия](../ru/conversions.md)

## Conversions (`<T>Root`) and the XML serializer

| Method                 | Array                     | Number                | String               | Object               | Set                  | Map                         |
| ---------------------- | ------------------------- | --------------------- | -------------------- | -------------------- | -------------------- | --------------------------- |
| `toString(…)`          | join, `', '`              | radix, 10             | the string           | `key: value`, `', '` | join, `', '`         | `key: value`, `', '`        |
| `toJson()`             | `JSON.stringify`          | `JSON.stringify`      | quoted string        | `JSON.stringify`     | as an array          | as an object                |
| `toXML(…)`             | `<items><item>`           | —                     | `<value>`            | `<object><key>`      | `<items><item>`      | `<map><key>`                |
| `toArray()`            | —                         | `[value]`             | characters           | values               | values               | `[key, value]` entries      |
| `toObject()`           | `{ 0: a, 1: b }`          | `{ value }`           | —                    | —                    | —                    | `String(key)` properties    |
| other                  | `toSet()`                 | `toBoolean()`         | `toNumber()`         | `toMap()`            | —                    | —                           |

Text and booleans are raw values; arrays, objects, sets and maps come back as wrappers, so the chain goes on:

```ts
collection(['a', 'b']).toObject().toMap().toArray().map(([key, item]) => `${key}=${item}`).get(); // ['0=a', '1=b']
```

Details that are easy to miss:

- `JSON.stringify` writes a `Set` and a `Map` as `{}`, so `SetRoot.toJson()` writes the values as an array and
  `MapRoot.toJson()` writes the entries as an object.
- `MapRoot.toJson()`, `toObject()` and `toXML()` turn keys into text with `String(key)`. Keys `1` and `'1'` become
  one property; the later entry wins.
- `StringRoot.toNumber()` gives `NaN` for an empty or blank string, unlike `Number('')`, which gives `0`.
- `StringRoot.toArray()` splits by code points, so an emoji stays one element.
- `NumberRoot.toJson()` writes `NaN` and `Infinity` as `null`, as `JSON.stringify` does.

`toXML` uses `toXml(name, value, item)` from `src/utils.ts`; the package has no XML dependency.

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

- A valid name starts with a letter or `_` and holds letters, digits, `_`, `-` and `.`. A key such as `'first name'`
  or `1` throws `TypeError`: the serializer does not invent names.
- `& < > " '` are escaped. No XML declaration is added.

```ts
collection([{ id: 1 }]).toXML('users', 'user'); // '<users><user><id>1</id></user></users>'
```

## Transitions between types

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

Every type also returns new instances of itself (`map`, `filter`, `after`, `clamp`, `trim`, `pick`, `add`, `set`,
`mapValues`, `transform`, `chain`…), see the [method return table](returns.md).
