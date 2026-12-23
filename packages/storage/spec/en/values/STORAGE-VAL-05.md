# STORAGE-VAL-05. JSON by default, any codec on request

[Русская версия](../../ru/values/STORAGE-VAL-05.md)

`MUST` · `planned`

Values are stored as JSON unless the key has its own `codec` with `encode` and `decode`.
