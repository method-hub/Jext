# HTTP-PRG-04. Прогресс — плагин

[English version](../../en/progress/HTTP-PRG-04.md)

`MUST` · `сделано`

Прогресс даёт плагин `@metapraxis/jext-http/progress`; без него `onUploadProgress` и `onDownloadProgress` не
компилируются, а XHR-транспорта нет в бандле.

Проверяют:

- [Unit: Kit.transport.missing](../../../tests/Unit/Root/Kit/Kit.transport.missing.test.ts)
- [Feature: Http.core.progress](../../../tests/Feature/Http/Http.core.progress.test.ts)
- [Feature: Http.upload-progress](../../../tests/Feature/Http/Http.upload-progress.test.ts)
- урок [70.progress.upload](../../../examples/70.progress.upload/ru.md)
