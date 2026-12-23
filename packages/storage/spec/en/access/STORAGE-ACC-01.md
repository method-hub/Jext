# STORAGE-ACC-01. Nothing is read at import

[Русская версия](../../ru/access/STORAGE-ACC-01.md)

`MUST` · `planned`

Importing the package and creating a store never touch `globalThis.localStorage` or `globalThis.sessionStorage`: the area is opened on the first read or write, inside `try`/`catch`, because reading the property itself can throw (`SecurityError` in browsers, Node.js 26 without `--localstorage-file`).
