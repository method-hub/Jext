# STORAGE-EVT-03. A clear in another tab

[Русская версия](../../ru/changes/STORAGE-EVT-03.md)

`MUST` · `planned`

A native `clear()` in another tab (`event.key === null`) calls every subscriber of the store, with `null` for the store listener.
