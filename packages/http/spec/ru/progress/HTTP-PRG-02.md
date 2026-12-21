# HTTP-PRG-02. Прогресс скачивания

[English version](../../en/progress/HTTP-PRG-02.md)

`MUST` · `сделано`

`.onDownloadProgress(listener)` есть у любого запроса и считает поток тела `fetch`.

Проверяют:

- [Unit: Http.send.download-progress](../../../tests/Unit/Http/Http.send.download-progress.test.ts)
- [Integration: Http.get.download-progress](../../../tests/Integration/Http/Http.get.download-progress.test.ts)
- урок [71.progress.download](../../../examples/71.progress.download/ru.md)
