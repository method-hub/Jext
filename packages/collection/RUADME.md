# @metapraxis/jext-collection

[English version](README.md)

`collection(value)` оборачивает массив, строку, число, boolean, объект, `Set` или `Map` в типизированный объект
для цепочек. Операции записи в массив по умолчанию работают с копией.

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

Условия (`when`, `unless`, `alt`, `cond`) получают сырое значение, шаги получают обёртку, поэтому в шаге доступен
любой метод типа ([ADR 0002](adr/ru/0002-pipeline-callbacks-receive-the-wrapper.md)):

```ts
collection(15)
    .cond([
        [(value) => value > 100, (self) => self.clamp(0, 100)],
        [(value) => value < 0, (self) => self.clamp(0, 100)],
    ])
    .get(); // 15
```

Преобразования переводят значение в другую обёртку или выводят его из цепочки:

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

Чистые функции, на которых построены методы, можно импортировать отдельно: `import { unique, chunk } from
'@Collection/Array/extensions'`.

| Тип      | Свои методы (`<T>Extensions`, `<T>Prototype`) | Преобразования (`<T>Root`)                               |
| -------- | --------------------------------------------- | -------------------------------------------------------- |
| `Array`  | `push`, `map`, `filter`, `chunk`, `groupBy`           | `toString`, `toJson`, `toXML`, `toObject`, `toSet`       |
| `Number` | `clamp`, `inRange`, `toFixed`, `toPrecision`  | `toString`, `toJson`, `toBoolean`, `toArray`, `toObject` |
| `Boolean` | `and`, `or`, `xor`, `not`, `choose`         | `toString`, `toJson`, `toXML`, `toNumber`, `toArray`     |
| `String` | `capitalize`, `palindrome`, `trim`, `split`   | `toString`, `toJson`, `toXML`, `toNumber`, `toArray`     |
| `Object` | `pick`, `omit`, `keys`, `entries`             | `toString`, `toJson`, `toXML`, `toArray`, `toMap`        |
| `Set`    | `map`, `filter`, `add`, `has`                 | `toString`, `toJson`, `toXML`, `toArray`                 |
| `Map`    | `mapValues`, `filter`, `has`, `set`           | `toString`, `toJson`, `toXML`, `toObject`, `toArray`     |

У каждого типа также есть `transform`, `up`, `chain`, `pipe`, `fork`, `is`, `tap`, `when`, `unless`, `alt`, `cond`,
`whenEmpty`, `whenNotEmpty`, `otherwise`, `assert`, `validate`, `catch` и `result`. Проверка (`is`, `every`, `has`, `inRange`…)
возвращает `BooleanExtensions`, так что цепочка продолжается; ответ читайте через `get()`, потому что обёртка в
`if (…)` всегда истинна. `pipe` подключает обычные функции, `fork` считает именованные результаты:

```ts
collection([1, 2, 3, 4])
    .pipe((list) => list.filter((n) => n % 2 === 0), (list) => list.length) // NumberExtensions
    .is((count) => count > 1)
    .choose('many', 'few')
    .get(); // 'many'

if (collection(list).is((items) => items.length > 0).get()) { … } // .get() читает boolean
```

Callback, который бросил ошибку, не обрывает цепочку посередине: ошибка идёт дальше до `catch`, `result()` или конца
цепочки ([ошибки](docs/ru/errors.md)):

```ts
collection(['1', 'x'])
    .map((text) => parse(text)) // бросает на 'x'
    .catch(() => [0])
    .get(); // [0]

collection('{bad').pipe(JSON.parse).result(); // { data: null, error: SyntaxError }
```

`validate(schema)` проверяет значение любой Standard Schema (Zod, Valibot, ArkType…) и продолжает цепочку с её
типизированным результатом; значение, которое не прошло, роняет цепочку с `ValidationError`. `lazy()` выполняет шаги
массива за один проход и останавливается раньше ([ленивые массивы](docs/ru/lazy.md)):

```ts
collection(million).lazy().map((n) => n * 2).filter((n) => n % 3 === 0).take(3).get(); // читает 7 элементов: [0, 6, 12]
```

Обёртки можно передавать прямо в `JSON.stringify`, `for…of` и spread: `JSON.stringify({ tags: collection(set) })`.

- Как это устроено и что возвращает каждый метод: [docs/ru/README.md](docs/ru/README.md)
- Решения: [adr/](adr/ru/README.md)
- Изменения: [CHANGELOG.md](CHANGELOG.md)

Записи в массив по умолчанию копируют его, и переданный массив никогда не меняется. `mutable()` копирует его один раз,
и следующие записи (`push`, `sort`, `splice`…) меняют эту копию и возвращают ту же обёртку; `immutable()` снова
включает копирование. `pop` и `shift` возвращают обёртку, а не удалённый элемент. Подробнее:
[режимы записи](docs/ru/write-modes.md).

```ts
import { ArrayExtensions } from '@metapraxis/jext-collection/array';
import { chunk } from '@metapraxis/jext-collection/array/chunk';

ArrayExtensions.of([1, 2, 3]).push(4).get(); // [1, 2, 3, 4]
chunk([1, 2, 3], 2);                       // [[1, 2], [3]]
```

[Спецификация массива](spec/ru/array/README.md)
