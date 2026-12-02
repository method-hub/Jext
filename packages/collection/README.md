# @metapraxis/jext-collection

[Русская версия](RUADME.md)

`collection(value)` wraps an array, string, number, boolean, object, `Set` or `Map` into a typed chainable object. Array writes use copy-on-write by default.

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
| `Boolean` | `and`, `or`, `xor`, `not`, `choose`         | `toString`, `toJson`, `toXML`, `toNumber`, `toArray`     |
| `String` | `capitalize`, `palindrome`, `trim`, `split`   | `toString`, `toJson`, `toXML`, `toNumber`, `toArray`     |
| `Object` | `pick`, `omit`, `keys`, `entries`             | `toString`, `toJson`, `toXML`, `toArray`, `toMap`        |
| `Set`    | `map`, `filter`, `add`, `has`                 | `toString`, `toJson`, `toXML`, `toArray`                 |
| `Map`    | `mapValues`, `filter`, `has`, `set`           | `toString`, `toJson`, `toXML`, `toObject`, `toArray`     |

Every type also has `transform`, `up`, `chain`, `pipe`, `fork`, `is`, `tap`, `when`, `unless`, `alt`, `cond`,
`whenEmpty`, `whenNotEmpty`, `otherwise`, `assert`, `validate`, `catch` and `result`. A check (`is`, `every`, `has`, `inRange`…)
returns a `BooleanExtensions`, so the chain goes on; read the answer with `get()`, because a wrapper in `if (…)` is
always true. `pipe` plugs in ordinary functions, `fork` computes named results:

```ts
collection([1, 2, 3, 4])
    .pipe((list) => list.filter((n) => n % 2 === 0), (list) => list.length) // NumberExtensions
    .is((count) => count > 1)
    .choose('many', 'few')
    .get(); // 'many'

if (collection(list).is((items) => items.length > 0).get()) { … } // .get() reads the boolean
```

A callback that throws does not break the chain in the middle: the error travels on to `catch`, `result()` or the
end of the chain ([errors](docs/en/errors.md)):

```ts
collection(['1', 'x'])
    .map((text) => parse(text)) // throws on 'x'
    .catch(() => [0])
    .get(); // [0]

collection('{bad').pipe(JSON.parse).result(); // { data: null, error: SyntaxError }
```

`validate(schema)` checks a value with any Standard Schema (Zod, Valibot, ArkType…) and goes on with its typed output;
a value that does not pass fails the chain with a `ValidationError`. `lazy()` runs the Array steps in one pass and
stops early ([lazy arrays](docs/en/lazy.md)):

```ts
collection(million).lazy().map((n) => n * 2).filter((n) => n % 3 === 0).take(3).get(); // reads 7 items: [0, 6, 12]
```

Wrappers go straight into `JSON.stringify`, `for…of` and spread: `JSON.stringify({ tags: collection(set) })`.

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
