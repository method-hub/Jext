# STORAGE-KEY-01. Типизированный хэндл на ключ

[English version](../../en/keys/STORAGE-KEY-01.md)

`MUST` · `в плане`

`store.key(name, fallback)` возвращает `Key<T>` с `get`, `read`, `set`, `remove` и `subscribe`; `T` берётся из значения по умолчанию.
