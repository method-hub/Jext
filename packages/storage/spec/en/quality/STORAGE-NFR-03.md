# STORAGE-NFR-03. As fast as the fastest

[Русская версия](../../ru/quality/STORAGE-NFR-03.md)

`MUST` · `planned`

A read and a write through a handle are no slower than with store2, storejs and unstorage, and a repeated read of an unchanged value is faster than `JSON.parse(localStorage.getItem(key))`.
