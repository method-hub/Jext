# @metapraxis/jext-collection

[Русская версия](RUADME.md)

`collection(value)` wraps an array, string, number, object, `Set` or `Map` into a typed chainable object. Array writes use copy-on-write by default.

```ts
import collection from '@metapraxis/jext-collection';

collection(['b', 'a', 'c'])
    .after('a', 'x') // ['b', 'a', 'x', 'c']
    .filter((letter) => letter !== 'c')
    .when(
        (letters) => letters.length > 2,
        (self) => self.map((letter) => letter.toUpperCase())
    )
    .get(); // ['B', 'A', 'X']
```

Conditions (`when`, `unless`, `alt`, `cond`) receive the raw value, steps receive the wrapper, so a step can call
any method of the type ([ADR 0002](adr/en/0002-pipeline-callbacks-receive-the-wrapper.md)):

```ts
collection(15)
    .cond([
        [(value) => value > 100, (self) => self.clamp(0, 100)],
        [(value) => value < 0, (self) => self.clamp(0, 100)],
    ])
    .get(); // 15
```

Conversions move a value to another wrapper or out of the chain:

```ts
collection([1, 2, 2, 3]).toSet().get(); // Set {1, 2, 3}
collection({ id: 1, name: 'Ann', password: 'x' }).omit(['password']).toJson(); // '{"id":1,"name":"Ann"}'
collection('hello').capitalize().toArray().get(); // ['H', 'e', 'l', 'l', 'o']
collection(new Map([['a', 1]]))
    .mapValues((value) => value * 10)
    .toObject()
    .get(); // { a: 10 }
collection(['a', 'b']).toXML(); // '<items><item>a</item><item>b</item></items>'
```

The Array functions can be imported individually from the package, for example via `@metapraxis/jext-collection/array/chunk`.

| Type     | Own methods (`<T>Extensions`, `<T>Prototype`) | Conversions (`<T>Root`)                                  |
| -------- | --------------------------------------------- | -------------------------------------------------------- |
| `Array`  | `push`, `map`, `filter`, `chunk`, `groupBy`           | `toString`, `toJson`, `toXML`, `toObject`, `toSet`       |
| `Number` | `clamp`, `inRange`, `toFixed`, `toPrecision`  | `toString`, `toJson`, `toBoolean`, `toArray`, `toObject` |
| `String` | `capitalize`, `palindrome`, `trim`, `split`   | `toString`, `toJson`, `toXML`, `toNumber`, `toArray`     |
| `Object` | `pick`, `omit`, `keys`, `entries`             | `toString`, `toJson`, `toXML`, `toArray`, `toMap`        |
| `Set`    | `map`, `filter`, `add`, `has`                 | `toString`, `toJson`, `toXML`, `toArray`                 |
| `Map`    | `mapValues`, `filter`, `has`, `set`           | `toString`, `toJson`, `toXML`, `toObject`, `toArray`     |

Every type also has `transform`, `up`, `chain`, `tap`, `when`, `unless`, `alt` and `cond`.

- How it works and what each method returns: [docs/en/README.md](docs/en/README.md)
- Decisions: [adr/](adr/en/README.md)
- Changes: [CHANGELOG.md](CHANGELOG.md)

Array writes copy by default, and the array you pass is never changed. `mutable()` copies it once and lets the next
writes (`push`, `sort`, `splice`…) change that copy and return the same wrapper; `immutable()` turns copying back on.
`pop` and `shift` return the wrapper, not the removed element. Details: [write modes](docs/en/write-modes.md).

```ts
import { ArrayExtensions } from '@metapraxis/jext-collection/array';
import { chunk } from '@metapraxis/jext-collection/array/chunk';

ArrayExtensions.of([1, 2, 3]).push(4).get(); // [1, 2, 3, 4]
chunk([1, 2, 3], 2);                       // [[1, 2], [3]]
```

[Array specification](spec/en/array/README.md)
