# Режимы записи массива: `mutable()` и `immutable()`

[English version](../en/write-modes.md)

По умолчанию обёртка массива неизменяемая: каждая запись возвращает новую обёртку над новым массивом. Поэтому длинная
цепочка записей копирует массив на каждом шаге. `mutable()` позволяет скопировать один раз и дальше писать на месте.
Решение: [ADR 0003](../../adr/ru/0003-array-write-modes.md). Требование:
[COL-ARR-02](../../spec/ru/array/COL-ARR-02.md).

## Правило

- Массив, переданный в `collection()`, не меняется ни в одном режиме.
- `mutable()` один раз копирует массив и возвращает обёртку, которой принадлежит копия. У уже изменяемой обёртки
  возвращает её же и ничего не копирует.
- Запись в изменяемой обёртке (`push`, `unshift`, `pop`, `shift`, `splice`, `fill`, `copyWithin`, `reverse`, `sort`,
  `after`, `before`) меняет её собственный массив и возвращает ту же обёртку.
- `immutable()` возвращает обёртку над тем же массивом; следующая запись снова копирует.
- Метод, который вычисляет новый массив (`map`, `filter`, `chunk`, `toSorted`…), возвращает новую обёртку и сохраняет
  режим.

## Режимы в одной цепочке

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Immutable: collection(source)
    Immutable --> Immutable: push / sort / … (copy, new wrapper)
    Immutable --> Mutable: mutable() (one copy)
    Mutable --> Mutable: push / sort / … (in place, same wrapper)
    Mutable --> Mutable: mutable() (same wrapper)
    Mutable --> Immutable: immutable() (same array, no copy)
    Immutable --> [*]: get()
    Mutable --> [*]: get()
```

```ts
const source = [3, 1];

const result = collection(source) // immutable: source в безопасности
    .mutable() //                     одна копия: [3, 1]
    .push(2) //                        на месте: [3, 1, 2], та же обёртка
    .sort() //                         на месте: [1, 2, 3], та же обёртка
    .immutable() //                    тот же массив, дальше копирует
    .push(4) //                        копия: [1, 2, 3, 4], новая обёртка
    .get();

source; // [3, 1]
```

## Как это устроено

`ArrayPipeline` хранит режим в поле `inPlace`. Каждая запись идёт через `edit(change)`:

```mermaid
flowchart LR
    W["write(...)"] --> E{"inPlace?"}
    E -- yes --> I["change(this.value)<br/>return this"]
    E -- no --> C["copy = this.value.slice()<br/>change(copy)<br/>return wrap(copy)"]
```

`wrap(array, inPlace = this.inPlace)` создаёт следующую обёртку и переносит режим. `mutable()` — это
`wrap(this.value.slice(), true)`; `immutable()` — `wrap(this.value, false)`. `transform` передаёт callback'у собственный
массив обёртки в изменяемом режиме и копию в остальных случаях; каждая ветка `up` получает свою копию.

## `pop` и `shift` возвращают обёртку

Нативные `pop` и `shift` возвращают удалённый элемент. В цепочке это оборвало бы цепочку, поэтому методы обёртки
возвращают обёртку оставшихся элементов. Сначала прочитайте элемент через `last()` или `first()`:

```ts
const queue = collection([1, 2, 3]);
const next = queue.first(); // 1
const rest = queue.shift().get(); // [2, 3]
```

Остальные записи принимают аргументы как нативные методы: `push([1, 2])` добавляет один элемент — массив; чтобы добавить
его элементы, разверните его: `push(...items)`.

## Копии поверхностные

Оба режима копируют массив, а не его элементы: объекты внутри общие у исходного массива и результата. Если исходный
массив должен остаться прежним, меняйте элемент через `map` и новый объект.
