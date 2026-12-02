# HTTP-REL-03. Что никогда не повторяется

[English version](../../en/reliability/HTTP-REL-03.md)

`MUST` · `сделано`

POST никогда не повторяется, если вызывающий не добавил его в `methods`; таймаут и отмена никогда не повторяются.

Проверяют:

- [Feature: Bootstrap.retry.post](../../../tests/Feature/Bootstrap/Bootstrap.retry.post.test.ts)
- [Unit: Http.send.retry.exhausted](../../../tests/Unit/Http/Http.send.retry.exhausted.test.ts)
