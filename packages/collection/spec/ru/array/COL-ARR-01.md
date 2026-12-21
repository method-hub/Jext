# COL-ARR-01. Операции массива

[English version](../../en/array/COL-ARR-01.md)

`MUST` · `сделано`

Обёртка массива предоставляет стандартные операции и расширения Jext. Операции, вычисляющие массив, возвращают его обёртку. Поиск возвращает элемент или `undefined`, проверки возвращают `BooleanExtensions` (COL-PIPE-01). Отдельные функции возвращают нативные значения и сохраняют входной массив.

`same` сравнивает позиции по правилу SameValueZero. `equal` сравнивает структуру вложенных значений и обрабатывает циклы. Обе операции отличают пропуск от явного `undefined`. `zip` и `zipWith` ориентируются на самый длинный вход и подставляют `undefined` в пропуски.

### ArrayExtensions

| Методы | Результат |
| --- | --- |
| `after`, `before`, `chunk`, `compact`, `diff`, `dissimilar`, `distinctBy`, `drop`, `dropLast`, `dropWhile`, `except`, `extract`, `filterDefined`, `intersection`, `pluck`, `repeat`, `repetitive`, `sampleSize`, `scan`, `shuffle`, `sortBy`, `take`, `takeLast`, `takeWhile`, `union`, `unique`, `unzip`, `windowed`, `zip`, `zipWith` | `ArrayExtensions` |
| `partition`, `splitAt` | [`ArrayExtensions`, `ArrayExtensions`] |
| `sum`, `avg`, `median`, `min`, `max`, `sumBy`, `avgBy` | `number` |
| `groupBy`, `keyBy`, `tally`, `tallyBy` | `Map` |
| `empty`, `equal`, `same` | `BooleanExtensions` |
| `first`, `last`, `minBy`, `maxBy`, `findMap`, `random` | `T \| undefined` |

### ArrayPrototype

| Методы | Результат |
| --- | --- |
| `concat`, `slice`, `flat`, `flatMap`, `map`, `filter`, `toSorted`, `toReversed`, `toSpliced`, `with` | `ArrayExtensions` |
| `push`, `unshift`, `pop`, `shift`, `splice`, `fill`, `copyWithin`, `reverse`, `sort` | `ArrayExtensions<T>` |
| `at`, `find`, `findLast` | `T \| undefined` |
| `findIndex`, `findLastIndex`, `indexOf`, `lastIndexOf` | `number` |
| `every`, `some`, `includes` | `BooleanExtensions` |
| `entries`, `keys`, `values` | `IterableIterator` |
| `join` | `string` |
| `reduce`, `reduceRight` | Аккумулятор |
| `forEach` | `void` |

Для числовых агрегатов пустой массив даёт `0` у `sum`, `avg` и `median`, `Infinity` у `min` и `-Infinity` у `max`. `minBy` и `maxBy` пропускают ключи `NaN` и выбирают первое значение при равных ключах. Функции выборки принимают необязательный генератор в диапазоне [0, 1). `pop` и `shift`
возвращают обёртку оставшихся элементов, а не удалённый элемент (COL-ARR-02).

Проверяют:

- [Операции прототипа](../../../tests/Unit/Array/ArrayPrototype)
- [Отдельные функции](../../../tests/Unit/Array/Extensions/Units)
- [Методы обёртки](../../../tests/Unit/Array/Extensions/Facade)
