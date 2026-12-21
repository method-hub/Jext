# HTTP-REL-13. Первый вызывающий получает настоящий ответ

[English version](../../en/reliability/HTTP-REL-13.md)

`SHOULD` · `сделано`

GET, который ушёл на сервер и сохранён, отвечает своему вызывающему тем `Response`, что вернул `fetch`: `url` и
`redirected` говорят, куда он был перенаправлен. Ответы из памяти это копии без `url` и `redirected`; глава о кэше
говорит об этом.

Проверяют:

- [Feature: Http.cache.redirect](../../../tests/Feature/Http/Http.cache.redirect.test.ts)
