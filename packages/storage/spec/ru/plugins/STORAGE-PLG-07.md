# STORAGE-PLG-07. Место в полной области: `evict`

[English version](../../en/plugins/STORAGE-PLG-07.md)

`SHOULD` · `в плане`

Плагин `evict` после `QuotaExceededError` удаляет просроченные ключи пространства имён, затем ближайшие к истечению и один раз повторяет запись.
