# STORAGE-PLG-01. Плагины в subpath-экспортах

[English version](../../en/plugins/STORAGE-PLG-01.md)

`MUST` · `в плане`

Каждый плагин импортируется из `@metapraxis/jext-storage/<name>` и ставится через `store.extend(plugin)`; опции, которые он добавляет, типизированы в `key()`.
