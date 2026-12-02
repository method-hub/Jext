# HTTP-PRG-02. Download progress

[Русская версия](../../ru/progress/HTTP-PRG-02.md)

`MUST` · `done`

`.onDownloadProgress(listener)` exists on every request and counts the body stream of `fetch`.

Proved by:

- [Unit: Http.send.download-progress](../../../tests/Unit/Http/Http.send.download-progress.test.ts)
- [Integration: Http.get.download-progress](../../../tests/Integration/Http/Http.get.download-progress.test.ts)
- lesson [71.progress.download](../../../examples/71.progress.download/en.md)
