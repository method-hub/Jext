# HTTP-REQ-08. `send()` — низкоуровневый вызов

[English version](../../en/requests/HTTP-REQ-08.md)

`MUST` · `сделано`

`http.send(url, init, options?)` остаётся низкоуровневым вызовом: принимает URL или `Request` и настройки `fetch`;
`Request` отправляется как есть.

Проверяют:

- [Unit: Http.send.options](../../../tests/Unit/Http/Http.send.options.test.ts)
- [Unit: Http.send.default-options](../../../tests/Unit/Http/Http.send.default-options.test.ts)
