# HTTP-PRG-01. Upload progress

[Русская версия](../../ru/progress/HTTP-PRG-01.md)

`MUST` · `done`

`.onUploadProgress(listener)` exists only on a `BodyRequest` and reports progress in every browser, through
`XMLHttpRequest`; a request without it goes through `fetch` unchanged.

Proved by:

- [Unit: Http.get.upload-progress.forbidden](../../../tests/Unit/Http/Http.get.upload-progress.forbidden.test.ts)
- [Browser: Http.post.upload-progress](../../../tests/Browser/Http/Http.post.upload-progress.test.ts)
- [Integration: Http.post.upload-progress](../../../tests/Integration/Http/Http.post.upload-progress.test.ts)
- lesson [70.progress.upload](../../../examples/70.progress.upload/en.md)
