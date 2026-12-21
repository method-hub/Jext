# Ошибки: упавшая цепочка и `catch`

[English version](../en/errors.md)

Решение: [ADR 0006](../../adr/ru/0006-errors-travel-the-chain.md). Требование: COL-PIPE-02.

Цепочка не бросает исключения из середины. Когда колбэк бросает ошибку, метод возвращает вместо обёртки **упавшую
цепочку**, и ошибка едет дальше, как отклонённый промис мимо всех `then`, до `catch` или до конца цепочки.

```ts
collection(['1', 'x', '3'])
    .map((text) => toNumber(text)) // бросает на 'x': цепочка падает здесь
    .filter((n) => n > 1)          // пропущен
    .catch(() => [0])              // восстановлена: теперь значение [0]
    .toString(',');                // '0'
```

## Что роняет цепочку

- Колбэк, который бросил исключение в методе, возвращающем обёртку: `map`, `filter`, `flatMap`, `sort`, `toSorted`,
  `every`, `some`, `dropWhile`, `takeWhile`, `distinctBy`, `sortBy`, `scan`, `map` и `filter` у Set, `mapValues` и
  `filter` у Map, а также любой колбэк, условие и шаг `Pipeline` (`when`, `cond`, `transform`, `up`, `chain`, `pipe`,
  `fork`, `is`, `tap`, `whenEmpty`…).
- `assert(predicate, error)`, если значение не прошло проверку: ошибка это `new Error(message)` или то, что построил
  `error(value)`. Ничего не бросается.
- `validate(schema)`, если значение не прошло Standard Schema (Zod, Valibot, ArkType…): ошибка это `ValidationError`
  с `issues` (что и где не так) и `value`. Асинхронная схема роняет цепочку с `TypeError`. Значение, которое прошло
  проверку, идёт дальше как результат схемы, с её типом:

  ```ts
  const { data, error } = collection(text)
      .pipe((raw) => JSON.parse(raw) as object)
      .validate(User)          // ObjectExtensions<User> или упавшая цепочка
      .pick(['id', 'name'])
      .result();
  error?.name;                 // 'ValidationError' или 'SyntaxError'
  ```

  Пакет экспортирует только `collection()`, поэтому ошибку узнают по `name`. Решение:
  [ADR 0008](../../adr/ru/0008-lazy-arrays-and-validate.md).

Метод, который завершает цепочку сырым значением и вызывает колбэк (`find`, `reduce`, `sumBy`, `groupBy`…), выпускает
ошибку как есть: после него нет цепочки, которая бы её понесла.

## Как устроено: `Failure`

```mermaid
flowchart LR
    W[wrapper] -- "map(callback)" --> T{callback throws?}
    T -- no --> N[new wrapper]
    T -- yes --> F["Failure(error)"]
    F -- "filter, toObject, clamp, … (any method that returns a wrapper)" --> F
    F -- "catch(handler)" --> C["wrapper of handler(error)"]
    F -- "result()" --> RES["{ data: null, error }"]
    F -- "get, toJson, first, … (TERMINAL_NAMES)" --> X[[throws the original error]]
```

`src/Abstracts/Failure.ts` один класс на все типы. Когда создаётся первый `Failure`, он обходит прототипы семи
классов обёрток и определяет на `Failure.prototype` каждое имя метода:

- имя из `TERMINAL_NAMES` (`get`, `value`, `toJson`, `toString`, `toXML`, `toJSON`, `first`, `sum`, `find`,
  `[Symbol.iterator]`…, методы, чей тип возврата не обёртка) бросает исходную ошибку;
- любое другое имя возвращает тот же `Failure`, поэтому цепочка продолжается, какой бы тип ни вернул упавший шаг:
  `collection('{bad').pipe(JSON.parse).clamp(0, 10).toFixed(2)` пропускает оба.

`Failure` не импортирует ни одной обёртки: `src/Abstracts/wrapAny.ts` передаёт классы через `Failure.install`, и цикл
импортов остаётся прежним. Тест (`tests/Unit/Abstracts/Failure/terminals`) на этапе компиляции сверяет
`TERMINAL_NAMES` с типами возврата всех обёрток, поэтому новый метод с сырым значением не забудется.

На цепочке без ошибки `catch` возвращает ту же обёртку, а `result()` возвращает `{ data: value, error: null }`.

## Как завершить цепочку

| Как                 | Цепочка не упала          | Цепочка упала                            |
| ------------------- | ------------------------- | ---------------------------------------- |
| `get()`, `toJson()`… | значение                  | бросает исходную ошибку с её стеком      |
| `result()`          | `{ data: value, error: null }` | `{ data: null, error }`              |
| `catch(handler)`    | ту же обёртку             | обёртку того, что вернул `handler`       |

`catch` типизирован цепочкой в своём месте: на цепочке `string[]` обработчик должен вернуть `string[]`.
`get(fallback)` нет: восстановление пишется явно.

## Цена

`try/catch` в методе стоит несколько наносекунд на вызов. Это видно только на крошечных массивах: `filter` на
10 элементах упал с 9,9 млн до 8,7 млн операций в секунду; от 1 000 элементов разница в пределах шума (ADR 0006).
