# HTTP-PRG-04. Progress is a plugin

[Русская версия](../../ru/progress/HTTP-PRG-04.md)

`MUST` · `done`

Progress comes from the plugin `@metapraxis/jext-http/progress`; without it `onUploadProgress` and `onDownloadProgress`
do not compile, and the XHR transport is not in the bundle.

Proved by:

- [Unit: Kit.transport.missing](../../../tests/Unit/Root/Kit/Kit.transport.missing.test.ts)
- [Feature: Http.core.progress](../../../tests/Feature/Http/Http.core.progress.test.ts)
- [Feature: Http.upload-progress](../../../tests/Feature/Http/Http.upload-progress.test.ts)
- lesson [70.progress.upload](../../../examples/70.progress.upload/en.md)
