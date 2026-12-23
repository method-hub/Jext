# STORAGE-NFR-03. Не медленнее самых быстрых

[English version](../../en/quality/STORAGE-NFR-03.md)

`MUST` · `в плане`

Чтение и запись через хэндл не медленнее, чем в store2, storejs и unstorage, а повторное чтение неизменённого значения быстрее `JSON.parse(localStorage.getItem(key))`.
