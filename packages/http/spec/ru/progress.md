# HTTP-PRG. Прогресс

[English version](../en/progress.md)

Прогресс отправки и скачивания.

## HTTP-PRG-01

`MUST` · `сделано`

`.onUploadProgress(listener)` есть только у `BodyRequest` и сообщает прогресс в любом браузере через `XMLHttpRequest`;
запрос без слушателя идёт через `fetch` без изменений.

Проверяют:

- [Unit: Http.get.upload-progress.forbidden](../../tests/Unit/Http/Http.get.upload-progress.forbidden.test.ts)
- [Browser: Http.post.upload-progress](../../tests/Browser/Http/Http.post.upload-progress.test.ts)
- [Integration: Http.post.upload-progress](../../tests/Integration/Http/Http.post.upload-progress.test.ts)
- урок [70.progress.upload](../../examples/70.progress.upload/ru.md)

## HTTP-PRG-02

`MUST` · `сделано`

`.onDownloadProgress(listener)` есть у любого запроса и считает поток тела `fetch`.

Проверяют:

- [Unit: Http.send.download-progress](../../tests/Unit/Http/Http.send.download-progress.test.ts)
- [Integration: Http.get.download-progress](../../tests/Integration/Http/Http.get.download-progress.test.ts)
- урок [71.progress.download](../../examples/71.progress.download/ru.md)

## HTTP-PRG-03

`MUST` · `сделано`

Слушатель получает `{ loaded, total?, percent? }`; без известного размера он всё равно вызывается, только с `loaded`;
`percent` — целое число от 0 до 100, и отправка известного размера заканчивается на 100.

Проверяют:

- [Integration: Http.get.download-progress.unknown](../../tests/Integration/Http/Http.get.download-progress.unknown.test.ts)
- [Unit: Meter](../../tests/Unit/Transport/Meter/)

## HTTP-PRG-04

`MUST` · `в плане`

Прогресс даёт плагин `@metapraxis/jext-http/progress`; без него `onUploadProgress` и `onDownloadProgress` не
компилируются, а XHR-транспорта нет в бандле.
