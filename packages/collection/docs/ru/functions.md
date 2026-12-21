# Чистые функции и копии

[English version](../en/functions.md)

Логика каждого метода `<T>Extensions` живёт в чистой функции в `src/<T>/extensions/<name>.ts`, которую
реэкспортирует `src/<T>/extensions/index.ts`. Метод только передаёт `this.value` и заворачивает результат:

```ts
// src/Number/NumberExtensions.ts
public clamp(min: number, max: number): NumberExtensions {
    return new NumberExtensions(clamp(this.value, min, max));
}
```

| Папка               | Функции                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| `Array/extensions`  | `after`, `avg`, `avgBy`, `before`, `chunk`, `compact`, `diff`, `dissimilar`, `distinctBy`, `drop`, `dropLast`, `dropWhile`, `empty`, `equal`, `except`, `extract`, `filterDefined`, `findMap`, `first`, `groupBy`, `intersection`, `keyBy`, `last`, `max`, `maxBy`, `median`, `min`, `minBy`, `partition`, `pluck`, `random`, `repeat`, `repetitive`, `same`, `sampleSize`, `scan`, `shuffle`, `sortBy`, `splitAt`, `sum`, `sumBy`, `take`, `takeLast`, `takeWhile`, `tally`, `tallyBy`, `union`, `unique`, `unzip`, `windowed`, `zip`, `zipWith` |
| `Number/extensions` | `clamp`, `inRange`                                                                                 |
| `String/extensions` | `capitalize`, `palindrome`                                                                         |
| `Object/extensions` | `pick`, `omit`                                                                                     |
| `Set/extensions`    | `map`, `filter`                                                                                    |
| `Map/extensions`    | `mapValues`, `filter`                                                                              |

Контракты и типы результатов массива описаны в [спецификации](../../spec/ru/array/README.md).

Кто копирует, чтобы ничего не копировалось дважды:

- Чистая функция возвращает новое значение и никогда не меняет аргумент (`after`, `pick`, `omit`, `map`…). Метод
  передаёт `this.value` без предварительной копии.
- Нативный метод, который сам возвращает новое значение (`Array.prototype.map`, `filter`, `String.prototype.trim`),
  заворачивается как есть.
- Нативный метод, который меняет значение (`Set.prototype.add`, `Map.prototype.set`), вызывается на
  `new Set(this.value)` / `new Map(this.value)`.
- `transform` и `up` дают callback'ам значение без копии, но с типом только для чтения (`ReadonlyValue<T>`:
  `readonly T[]`, `ReadonlySet`, `ReadonlyMap`, `Readonly<T>`), поэтому callback, который его меняет, не
  скомпилируется. Условия, `tap` и шаги `when` тоже получают значение или обёртку без копии: они только читают, а
  методы обёртки копируют сами. `pipe` и `fork` тоже передают значение без копии; `pipe` оставляет ему собственный
  тип, чтобы подключались обычные функции с изменяемыми параметрами, и они не должны его менять.
- Копии поверхностные: вложенные объекты общие у оригинала и результата.

В изменяемом режиме записи массива меняют собственный массив обёртки: см. [Режимы записи массива](write-modes.md).
