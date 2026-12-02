# COL-ARR-02. Режимы записи

[English version](../../en/array/COL-ARR-02.md)

`MUST` · `сделано`

По умолчанию операции записи работают с поверхностной копией. `mutable()` включает запись в текущий массив. `immutable()` возвращает копирование для следующих операций. Переключатель возвращает обёртку над текущим массивом со своим режимом. Операции, вычисляющие новый массив, переносят режим. `push`, `unshift` и `splice` раскрывают аргументы-массивы на один уровень и возвращают обёртку результирующего массива. `pop` и `shift` также возвращают обёртку оставшегося массива. Копирующие методы вроде `with` и `toSorted` создают самостоятельный массив в обоих режимах.

`before` и `after` используют тот же режим при вставке. Отдельные функции всегда создают копии. Вход типа `readonly T[]` допускает запись через новый результат, например `slice().mutable()`. `transform` получает текущий контейнер в режиме записи и копию по умолчанию. Ветки `up` получают независимые копии.

Проверяют:

- [mutable-mode](../../../tests/Feature/Collection/Collection.array.mutable-mode.test.ts)
- [mutable-map](../../../tests/Feature/Collection/Collection.array.mutable-map.test.ts)
- [mutable-copy](../../../tests/Feature/Collection/Collection.array.mutable-copy.test.ts)
- [mutable-transform](../../../tests/Feature/Collection/Collection.array.mutable-transform.test.ts)
- [readonly](../../../tests/Feature/Collection/Collection.array.readonly.test.ts)
