# STORAGE-ACC-03. Memory when the area is unavailable

[Русская версия](../../ru/access/STORAGE-ACC-03.md)

`MUST` · `planned`

When the area cannot be opened or a probe write fails, the store keeps its values in memory, works the same way, reports `SecurityError` once through `onError`, and says `persistent: false`.
