# Замеры производительности

[English version](../en/performance.md)

`tests/Performance/*.perf.test.ts` сравнивают jext с флагманскими fp-библиотеками, которые стоят в devDependencies
пакета: `lodash`, `es-toolkit` (и `es-toolkit/compat`, где в ядре нет такой функции), `remeda` и `ramda`.
`tinybench` (2.9) прогоняет каждый вариант, а тест печатает таблицу ops/sec для
каждого размера. Запуск: `npm run tests:performance`; CI они никогда не блокируют.

| Файл                                                   | Что сравнивает                                       | Размеры                      |
| ------------------------------------------------------ | ---------------------------------------------------- | ---------------------------- |
| `ArrayExtensions.map.perf.test.ts`                     | `map` против нативного метода                        | 100 000                      |
| `ArrayExtensions.map.libraries.perf.test.ts`           | `map`                                                | 10, 1 000, 100 000, 1 000 000 |
| `ArrayExtensions.filter.libraries.perf.test.ts`        | `filter`                                             | 10 … 1 000 000               |
| `ArrayExtensions.chain.map-filter.perf.test.ts`        | `map → filter` против `_.chain`, `R.pipe`, `pipe` из ramda | 10 … 1 000 000         |
| `unique.libraries.perf.test.ts`                        | `unique`                                             | 10 … 1 000 000               |
| `ArrayExtensions.chunk.perf.test.ts`                   | `chunk` по 3, функция и обёртка                      | 10 … 1 000 000               |
| `ArrayPrototype.push.perf.test.ts`                     | 100 вызовов `push`, режимы immutable и mutable       | 10, 1 000, 100 000           |
| `ArrayExtensions.chain.writes.perf.test.ts`            | `map → push → sort → reverse`, immutable и mutable   | 10 … 1 000 000               |
| `ObjectExtensions.pick.libraries.perf.test.ts`         | `pick` половины ключей                               | 10, 1 000, 100 000 ключей    |
| `ObjectExtensions.omit.libraries.perf.test.ts`         | `omit` половины ключей                               | 10, 1 000, 100 000 ключей    |
| `NumberExtensions.clamp.libraries.perf.test.ts`        | `clamp`, функция и обёртка                           | 10 … 1 000 000 вызовов       |
| `StringExtensions.capitalize.libraries.perf.test.ts`   | `capitalize` против `upperFirst` / `capitalize` из remeda | 10 … 1 000 000 вызовов  |

Каждый вариант обязан вернуть то же значение, тест проверяет это через `toEqual`, поэтому выиграть, сделав меньше
работы, нельзя. Маленькие размеры показывают цену самой обёртки, большие показывают, кто меньше копирует. `omit`
строит новый объект вместо удаления ключей из копии, потому что `delete` переводит объект V8 в медленный словарный
режим, а `clamp` использует простые сравнения, потому что `Math.min(Math.max())` на замерах был в несколько раз
медленнее. `chunk` копирует каждый кусок простым циклом: `Array.from` со `slice` на каждый кусок был до пяти раз
медленнее lodash на маленьких кусках.
