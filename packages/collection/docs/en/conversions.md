# Conversions and transitions between types

[Русская версия](../ru/conversions.md)

## Conversions (`<T>Root`) and the XML serializer

| Method                 | Array                     | Number                | String               | Object               | Set                  | Map                         | Boolean          |
| ---------------------- | ------------------------- | --------------------- | -------------------- | -------------------- | -------------------- | --------------------------- | ---------------- |
| `toString(…)`          | join, `', '`              | radix, 10             | the string           | `key: value`, `', '` | join, `', '`         | `key: value`, `', '`        | `'true'`         |
| `toJson()`             | `JSON.stringify`          | `JSON.stringify`      | quoted string        | `JSON.stringify`     | as an array          | as an object                | `'true'`         |
| `toJSON()`             | the array                 | the number            | the string           | the object           | an array             | a plain object              | the boolean      |
| `toXML(…)`             | `<items><item>`           | —                     | `<value>`            | `<object><key>`      | `<items><item>`      | `<map><key>`                | `<value>`        |
| `toArray()`            | —                         | `[value]`             | characters           | values               | values               | `[key, value]` entries      | `[value]`        |
| `toObject()`           | `{ 0: a, 1: b }`          | `{ value }`           | —                    | —                    | —                    | `String(key)` properties    | —                |
| `[Symbol.iterator]`    | elements                  | —                     | code points          | `[key, value]` pairs | values               | `[key, value]` entries      | —                |
| other                  | `toSet()`                 | `toBoolean()`         | `toNumber()`         | `toMap()`            | —                    | —                           | `toNumber()`     |

Text is a raw value, and so are the `Set` of `toSet()` and the `Map` of `toMap()`: their wrappers are [plugins](plugins.md).
Arrays, objects, numbers and booleans come back as wrappers, so the chain goes on.
`toJSON()` lets a wrapper go straight into `JSON.stringify`, and the iterator into `for…of` and spread:

```ts
collection(['a', 'b']).toObject().entries().map(([key, item]) => `${key}=${item}`).get(); // ['0=a', '1=b']
collection([1, 1, 2]).toSet(); // Set { 1, 2 }: a raw Set, the end of the chain
JSON.stringify({ tags: app(new Set(['a'])) }); // '{"tags":["a"]}', app = collection.extend({ use: [set] })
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

## Changing the type inside the chain: `pipe`, `fork`, `is`

`pipe(...steps)` takes one to eight ordinary functions, from this package, from lodash or your own. Each receives the
previous result, and the last result gets the wrapper `collection()` would give it (the type `Wrapped<R>` in
`src/Abstracts/Wrapped.ts` says which). The value is not copied, so the functions must not change it.

```ts
const sum = (list: number[]) => list.reduce((total, n) => total + n, 0);

collection([1, 2, 3, 4])
    .pipe((list) => list.filter((n) => n % 2 === 0), sum) // NumberExtensions
    .clamp(0, 5)
    .get(); // 5
```

`fork({ name: callback })` is `up` with names: an `ObjectExtensions` whose fields keep the types of their callbacks.
`is(predicate)` answers a question with a `BooleanExtensions`, which goes on with `and`, `or`, `not` or `choose`:

```ts
collection(orders)
    .fork({ count: (list) => list.length, total: (list) => sum(list.map((order) => order.price)) })
    .is((summary) => summary.total > 100)
    .choose('big', 'small')
    .get(); // 'big' or 'small'
```

A wrapper is an object, and an object is always truthy. `if (collection(list).is(isEmpty))` is always `true`, even for
an empty list; read the boolean with `get()` first:

```ts
if (collection(list).is((items) => items.length > 0)) { … }       // always true
if (collection(list).is((items) => items.length > 0).get()) { … } // right
```

Every type also returns new instances of itself (`map`, `filter`, `after`, `clamp`, `trim`, `pick`, `add`, `set`,
`mapValues`, `transform`, `otherwise`…), see the [method return table](returns.md).
