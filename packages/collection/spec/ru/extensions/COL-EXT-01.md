# COL-EXT-01. Расширение коллекции

[English version](../../en/extensions/COL-EXT-01.md)

`MUST` · `сделано`

`collection.extend([plugin])` возвращает новую вызываемую коллекцию. Регистрации накапливаются в новой коллекции. Дополнительный тип получает обёртку из её регистрации или `Value<T>`. Операции массива и переходы между шестью базовыми обёртками переносят регистрации дальше.

Первый плагин — `arrayBuffer` из подпути `@metapraxis/jext-collection/array-buffer`. Там же доступны самостоятельный класс `ArrayBufferExtensions` и функция `toBytes`. `Array.toArrayBuffer()` создаёт новый буфер и записывает в него беззнаковые байты по правилам `Uint8Array`. С плагином результат — `ArrayBufferExtensions`, без плагина — `Value<ArrayBuffer>`. Фабрика применяет то же правило к готовому нативному буферу.

Для кортежа регистраций TypeScript знает точный набор модулей. Динамический список может оказаться пустым, поэтому тип результата гарантирует только модули, известные до вызова.

Проверяют

- [Изоляция фабрик](../../../tests/Feature/Extensions/Collection.extend.isolation.test.ts)
- [Преобразование массива](../../../tests/Feature/Extensions/Collection.extend.array-chain.test.ts)
- [Переходы между типами](../../../tests/Feature/Extensions/Collection.extend.wrapper-transitions.test.ts)
- [Динамические регистрации](../../../tests/Feature/Extensions/Collection.extend.dynamic-list.test.ts)
- [Отдельный импорт](../../../tests/Feature/Imports/Imports.ArrayBufferExtensions.first.test.ts)
