# STORAGE-ACC-01. Импорт ничего не читает

[English version](../../en/access/STORAGE-ACC-01.md)

`MUST` · `в плане`

Импорт пакета и создание хранилища не трогают `globalThis.localStorage` и `globalThis.sessionStorage`: область открывается при первом чтении или записи, внутри `try`/`catch`, потому что само чтение свойства может бросить исключение (`SecurityError` в браузерах, Node.js 26 без `--localstorage-file`).
