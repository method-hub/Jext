# HTTP-NFR-05. Browsers and Node

[Русская версия](../../ru/quality/HTTP-NFR-05.md)

`MUST` · `done`

The package runs in the current Chromium, Firefox and WebKit (checked by browser tests) and in Node; `AbortSignal.any`
sets the floor: Chrome 116, Firefox 124, Safari 17.4, Node 20.3.

Proved by:

- [Browser: Http](../../../tests/Browser/Http/)
