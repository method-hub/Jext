# HTTP-REL-03. What is never repeated

[Русская версия](../../ru/reliability/HTTP-REL-03.md)

`MUST` · `done`

A POST is never repeated unless the caller adds it to `methods`; a timeout and an abort are never repeated.

Proved by:

- [Feature: Bootstrap.retry.post](../../../tests/Feature/Bootstrap/Bootstrap.retry.post.test.ts)
- [Unit: Http.send.retry.exhausted](../../../tests/Unit/Http/Http.send.retry.exhausted.test.ts)
