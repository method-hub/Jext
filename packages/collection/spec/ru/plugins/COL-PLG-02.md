# COL-PLG-02. Плагины set, map и array-buffer

[English version](../../en/plugins/COL-PLG-02.md)

`MUST` · `сделано`

Ядро оборачивает Array, Number, String, Boolean и Object; `Set` и `Map` оборачиваются как объекты, а `toSet()` и
`toMap()` возвращают сырые `Set` и `Map`. `@metapraxis/jext-collection/set` и `/map` экспортируют `set` и `map`,
которые оборачивают их в `SetExtensions` и `MapExtensions` с сохранением типов элементов.

`@metapraxis/jext-collection/array-buffer` экспортирует `arrayBuffer`, `ArrayBufferExtensions`, `isArrayBuffer` и
`toBytes`. Плагин оборачивает `ArrayBuffer`, в том числе из другого realm, а `SharedArrayBuffer`, типизированный массив
и любое другое значение оставляет ядру. `byteLength()` возвращает число байт, `slice(start, end)` копирует диапазон как
нативный метод, `toArray()` возвращает байты числами от 0 до 255; буфер никогда не меняется. Буфер без байт пустой для
`whenEmpty`.

Доказано:

- [Обёртка ArrayBuffer и функции](../../../tests/Unit/ArrayBuffer)
- [Через collection.extend](../../../tests/Feature/Plugins)
- [Set и Map без плагинов](../../../tests/Feature/Collection/Collection.set.core.test.ts)
- [toSet](../../../tests/Unit/Array/ArrayRoot/ArrayRoot.toSet.duplicates.test.ts), [toMap](../../../tests/Unit/Object/ObjectRoot/ObjectRoot.toMap.result.test.ts)
- [Загрузка первым](../../../tests/Feature/Imports/Imports.array-buffer.first.test.ts)
