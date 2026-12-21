# HTTP-REL-13. The first caller gets the real response

[Русская версия](../../ru/reliability/HTTP-REL-13.md)

`SHOULD` · `done`

A GET that is sent to the server and stored answers its caller with the `Response` of `fetch`: `url` and
`redirected` say where it was redirected. Answers from memory are copies without `url` and `redirected`; the chapter
on the cache says so.

Proved by:

- [Feature: Http.cache.redirect](../../../tests/Feature/Http/Http.cache.redirect.test.ts)
