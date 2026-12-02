# @metapraxis/jext-collection: решения

[English version](../en/README.md)

Решения, которые касаются только `@metapraxis/jext-collection`. Решения всего репозитория: [.github/docs/adr](../../../../.github/docs/adr/ru/README.md).

| №                                                      | Решение                                                         | Статус  |
| ------------------------------------------------------ | --------------------------------------------------------------- | ------- |
| [0001](0001-wrapper-ladder.md)                         | Одна лестница обёрток на каждый тип, неизменяемые значения      | принято |
| [0002](0002-pipeline-callbacks-receive-the-wrapper.md) | Колбэки конвейера получают обёртку                              | принято |
| [0003](0003-array-write-modes.md)                      | Запись в массив на месте, в собственной копии, по явному выбору | принято |
| [0004](0004-shared-pipeline-methods.md)                | Методы конвейера живут один раз в общем Pipeline                | принято |
| [0005](0005-boolean-wrapper.md)                        | У булевых своя обёртка, и каждая проверка возвращает её         | принято |
| [0006](0006-errors-travel-the-chain.md)                | Ошибка едет по цепочке до `catch`                               | принято |
| [0007](0007-pipe-fork-and-empty-values.md)             | `pipe`, `fork`, пустые значения, перебор и JSON                 | принято |
| [0008](0008-lazy-arrays-and-validate.md)               | Ленивые массивы и `validate` по Standard Schema                 | принято |
| [0009](0009-plugins.md)                                | Плагины через `collection.extend({ use })`, ядро не знает ни одного из них | принято |
