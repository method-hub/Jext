# @metapraxis/jext-collection

[English version](README.md)

`collection(value)` оборачивает массив, строку, число, объект, `Set` или `Map` в типизированный объект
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
| `String` | `capitalize`, `palindrome`, `trim`, `split`   | `toString`, `toJson`, `toXML`, `toNumber`, `toArray`     |
| `Object` | `pick`, `omit`, `keys`, `entries`             | `toString`, `toJson`, `toXML`, `toArray`, `toMap`        |
| `Set`    | `map`, `filter`, `add`, `has`                 | `toString`, `toJson`, `toXML`, `toArray`                 |
| `Map`    | `mapValues`, `filter`, `has`, `set`           | `toString`, `toJson`, `toXML`, `toObject`, `toArray`     |

У каждого типа также есть `transform`, `up`, `chain`, `tap`, `when`, `unless`, `alt` и `cond`.

- Как это устроено и что возвращает каждый метод: [docs/ru/ARCHITECTURE.md](docs/ru/ARCHITECTURE.md)
- Решения: [adr/](adr/ru/README.md)
- Изменения: [CHANGELOG.md](CHANGELOG.md)

Массивы в цепочке по умолчанию используют копирование при записи. `mutable()` включает запись в текущий массив, а `immutable()` возвращает копирование для следующих операций.

```ts
import { ArrayExtensions } from '@metapraxis/jext-collection/array';
import { chunk } from '@metapraxis/jext-collection/array/chunk';

ArrayExtensions.of([1, 2, 3]).push(4).get(); // [1, 2, 3, 4]
chunk([1, 2, 3], 2);                       // [[1, 2], [3]]
```

[Спецификация массива](spec/ru/array/README.md)

## Подключаемые модули

Модуль буфера доступен напрямую и через регистрацию в отдельной коллекции.

```ts
import collection from '@metapraxis/jext-collection';
import { arrayBuffer, ArrayBufferExtensions } from '@metapraxis/jext-collection/array-buffer';

const binary = collection.extend([arrayBuffer]);

collection([65, 66]).toArrayBuffer(); // Value<ArrayBuffer>
binary([64, 65]).map((n) => n + 1).toArrayBuffer().byteLength; // 2
ArrayBufferExtensions.of(new ArrayBuffer(2)).toArray().get(); // [0, 0]
```

[Контракт расширений](spec/ru/extensions/README.md)
