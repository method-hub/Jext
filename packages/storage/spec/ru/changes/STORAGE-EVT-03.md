# STORAGE-EVT-03. Очистка в другой вкладке

[English version](../../en/changes/STORAGE-EVT-03.md)

`MUST` · `в плане`

Нативный `clear()` в другой вкладке (`event.key === null`) вызывает всех подписчиков хранилища, а слушателю хранилища передаёт `null`.
