# Плагины: `collection.extend({ use })`

[English version](../en/plugins.md)

Тип, который нужен не каждому приложению, это плагин в subpath-экспорте, как в http
([ADR 0009](../../adr/ru/0009-plugins.md)). Ядро не знает ни одного плагина по имени, а приложение, которое не
импортирует плагин, не тащит его в бандл.

```ts
import collection from '@metapraxis/jext-collection';
import { arrayBuffer } from '@metapraxis/jext-collection/array-buffer';

const binary = collection.extend({ use: [arrayBuffer] });

binary(Uint8Array.of(1, 2, 3).buffer).slice(1).toArray().get(); // [2, 3]
binary([1, 2]).map((n) => n * 2).get(); // [2, 4]: типы ядра работают как раньше
collection(new ArrayBuffer(2)); // ObjectExtensions: у самой collection плагина нет
```

Ядро оборачивает Array, Number, String, Boolean и Object. С пакетом идут три плагина:

| Плагин        | Импорт                                    | Обёртка                  |
| ------------- | ----------------------------------------- | ------------------------ |
| `set`         | `@metapraxis/jext-collection/set`          | `SetExtensions<T>`       |
| `map`         | `@metapraxis/jext-collection/map`          | `MapExtensions<K, V>`    |
| `arrayBuffer` | `@metapraxis/jext-collection/array-buffer` | `ArrayBufferExtensions`  |

`toSet()` и `toMap()` остаются в ядре и возвращают сырые `Set` и `Map`: `app(collection(list).toSet())` продолжает
цепочку уже обёрткой плагина.

## Как значение находит обёртку

```mermaid
flowchart LR
    V[binary value] --> P1{arrayBuffer.test}
    P1 -- true --> W1[arrayBuffer.wrap: ArrayBufferExtensions]
    P1 -- false --> P2{next plugin test}
    P2 -- false --> C[wrapAny: the core wrappers]
```

`collection.extend` вызывает `extend(wrapAny, [], use)` из `src/Abstracts/extend.ts`. Он возвращает функцию, которая
спрашивает плагины в порядке установки, а любое другое значение отдаёт `wrapAny`, той же функции, что и
`collection()`. Список копируется при вызове `extend`: изменение массива `use` потом ничего не меняет. Плагин с уже
установленным `name` пропускается. У возвращённой функции тоже есть `extend`:

```ts
const app = binary.extend({ use: [dates] }); // array-buffer, потом dates, потом ядро
```

## Плагин

```ts
interface Plugin<I, W, C = (value: I) => W> {
    name: string;
    test(value: unknown): value is I; // моё ли это значение?
    wrap(value: I): W; // моя обёртка для него
    wrapper?: abstract new (...args: never[]) => unknown; // класс W, для упавшей цепочки
    terminals?: readonly PropertyKey[];
    '~call'?: C; // types only: the call signature, generic for Set and Map // методы W, которые возвращают сырое значение
}
```

Обёртка плагина это такая же лестница, как у ядра (`src/ArrayBuffer/`: `ArrayBufferPipeline` → `ArrayBufferRoot` →
`ArrayBufferPrototype` → `ArrayBufferExtensions`), поэтому у неё есть все общие методы: `when`, `pipe`, `catch`,
`whenEmpty`… `extend` передаёт `wrapper` и `terminals` в `Failure.adopt`: после ошибки упавшая цепочка пропускает
`slice` и бросает ошибку на `byteLength()`, как и на методах ядра ([ошибки](errors.md)).

## Чего обёртка плагина не делает

По цепочке не едет никакой контекст: обёртка, созданная внутри цепочки (`chain`, `pipe`, `up`, преобразование), знает
только типы ядра. Чтобы снова получить обёртку плагина, передайте значение в расширенную функцию:
`binary(chain.get())`. Так у обёртки одно поле и никакой лишней работы на каждом шаге `map` или `filter`.

## Типы

Расширенная функция это пересечение сигнатур вызова, по одной на плагин, потом перегрузки ядра:

```ts
binary(new ArrayBuffer(1)); // ArrayBufferExtensions
binary([1]); // ArrayExtensions<number>
```

## Размер

| Импорт                                | min + gzip |
| ------------------------------------- | ---------- |
| `collection`                          | 6.00 КБ    |
| `collection` + `set`, `map`, `array-buffer` | 6.62 КБ |

`tests/Size/Collection` проверяет, что ядро меньше lodash, es-toolkit, remeda и ramda и что в бандле ядра нет кода
плагинов.
