# Замеры производительности

[English version](../en/performance.md)

`tests/Performance/*.perf.test.ts` устраивают забег jext против флагманских fp-библиотек, которые стоят в
devDependencies пакета: `lodash`, `es-toolkit`, `remeda` и `ramda`. Правила в
[ADR 0008](../../adr/ru/0008-performance-contract.md), требование в
[COL-PERF-01](../../spec/ru/performance/COL-PERF-01.md). Запуск: `npm run tests:performance`: файлы идут по одному,
забег падает, когда jext медленнее, а CI их никогда не запускает.

## Что замеряется

Один файл на метод, по имени слоя, где метод живёт: `ArrayExtensions.chunk.perf.test.ts` для метода jext,
`ArrayPrototype.map.perf.test.ts` для обёртки над нативным методом, `ArrayExtensions.chain.*` для цепочки из
нескольких шагов. Так же для `NumberExtensions`, `StringExtensions`, `StringPrototype`, `ObjectExtensions` и
`ObjectPrototype`. Каждый файл идёт на 10, 1 000 и 100 000 элементов (ключей, вызовов).

У метода, которого нет ни в одной библиотеке (`shuffle`, `sampleSize`, `scan`, `findMap`, `after`, `before`,
`splice`, `fill`, `copyWithin`, итераторы…), файла нет.

## Два забега в файле

```mermaid
flowchart LR
    T[race title, forms] --> C{same result?}
    C -- no --> F1[test fails: toEqual]
    C -- yes --> FN[functions: jext function against bare library functions]
    C -- yes --> WR["wrappers: jext wrapper against _(), remeda pipe, ramda pipe"]
    FN --> L["lags: best competitor faster than jext / 0.9"]
    WR --> L
    L --> E[expect lags toEqual empty]
```

- `functions`: `chunk(array, 3)` против `lodash.chunk`, `toolkit.chunk`, `remeda.chunk`, `ramda.splitEvery`.
- `wrappers`: `ArrayExtensions.of(array).chunk(3).get()` против `lodash(array).chunk(3).value()`,
  `remeda.pipe(array, remeda.chunk(3))`, `ramda.pipe(ramda.splitEvery(3))(array)`. У es-toolkit нет обёртки, в этом
  забеге его нет.
- У нативного метода нет функции jext, поэтому в его файле только `wrappers`, а нативный вызов стоит строкой для
  сравнения.
- Запись (`push`, `sort`, `reverse`…) соревнуется на изменяемой обёртке (`mutable()`): это режим для записи.
  Неизменяемая обёртка стоит строкой для сравнения.

Строка с именем `native…` или `jext …` (с пробелом, например `jext immutable`) только для сравнения и забег не
роняет; `jext` замеряется; все остальные строки конкуренты.

Общий раннер `tests/Performance/support/race.ts` проверяет, что все строки вернули одно значение (необязательный
`normalize`, например `Map` в объект, делает сравнимыми разные типы результата), гоняет каждую форму в tinybench 2.9
и возвращает отставания: строку для каждой формы, где лучший конкурент делает больше, чем `ops/sec jext / 0.9`,
например `functions: toolkit is 4.31× faster (1,384,130 against 311,733 ops/sec)`. Тест ждёт, что отставаний нет.

## Как читать таблицу

| Колонка             | Что значит                                                                               |
| ------------------- | ---------------------------------------------------------------------------------------- |
| `Task Name`         | Строка: `jext`, конкурент или строка для сравнения                                       |
| `ops/sec`           | Вызовов в секунду, больше значит быстрее; забег сравнивает эту колонку                   |
| `Average Time (ns)` | Один вызов в наносекундах, `1e9 / ops/sec`                                               |
| `Margin`            | Разброс замера; больше ±5% значит шумный прогон, запустите файл ещё раз                  |
| `Samples`           | Сколько вызовов замерено за 250 мс забега                                                |

Маленькие размеры показывают цену самой обёртки, большие показывают, кто меньше копирует.

## Почему некоторые методы устроены так

`omit` строит новый объект вместо удаления ключей из копии, потому что `delete` переводит объект V8 в медленный
словарный режим, а `clamp` использует простые сравнения, потому что `Math.min(Math.max())` на замерах был в несколько
раз медленнее. `chunk` копирует каждый кусок простым циклом: `Array.from` со `slice` на каждый кусок был до пяти раз
медленнее lodash на маленьких кусках.
