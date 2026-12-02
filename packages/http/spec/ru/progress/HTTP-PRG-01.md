# HTTP-PRG-01. Прогресс отправки

[English version](../../en/progress/HTTP-PRG-01.md)

`MUST` · `сделано`

`.onUploadProgress(listener)` есть только у `BodyRequest` и сообщает прогресс в любом браузере через `XMLHttpRequest`;
запрос без слушателя идёт через `fetch` без изменений.

Проверяют:

- [Unit: Http.get.upload-progress.forbidden](../../../tests/Unit/Http/Http.get.upload-progress.forbidden.test.ts)
- [Browser: Http.post.upload-progress](../../../tests/Browser/Http/Http.post.upload-progress.test.ts)
- [Integration: Http.post.upload-progress](../../../tests/Integration/Http/Http.post.upload-progress.test.ts)
- урок [70.progress.upload](../../../examples/70.progress.upload/ru.md)
