# HTTP-PRG. Progress

[Русская версия](../ru/progress.md)

Progress of uploads and downloads.

## HTTP-PRG-01

`MUST` · `done`

`.onUploadProgress(listener)` exists only on a `BodyRequest` and reports progress in every browser, through
`XMLHttpRequest`; a request without it goes through `fetch` unchanged.

Proved by:

- [Unit: Http.get.upload-progress.forbidden](../../tests/Unit/Http/Http.get.upload-progress.forbidden.test.ts)
- [Browser: Http.post.upload-progress](../../tests/Browser/Http/Http.post.upload-progress.test.ts)
- [Integration: Http.post.upload-progress](../../tests/Integration/Http/Http.post.upload-progress.test.ts)
- lesson [70.progress.upload](../../examples/70.progress.upload/en.md)

## HTTP-PRG-02

`MUST` · `done`

`.onDownloadProgress(listener)` exists on every request and counts the body stream of `fetch`.

Proved by:

- [Unit: Http.send.download-progress](../../tests/Unit/Http/Http.send.download-progress.test.ts)
- [Integration: Http.get.download-progress](../../tests/Integration/Http/Http.get.download-progress.test.ts)
- lesson [71.progress.download](../../examples/71.progress.download/en.md)

## HTTP-PRG-03

`MUST` · `done`

The listener gets `{ loaded, total?, percent? }`; without a known size it is still called with `loaded` only; `percent`
is a whole number from 0 to 100, and an upload of known size ends at 100.

Proved by:

- [Integration: Http.get.download-progress.unknown](../../tests/Integration/Http/Http.get.download-progress.unknown.test.ts)
- [Unit: Meter](../../tests/Unit/Transport/Meter/)

## HTTP-PRG-04

`MUST` · `planned`

Progress comes from the plugin `@metapraxis/jext-http/progress`; without it `onUploadProgress` and `onDownloadProgress`
do not compile, and the XHR transport is not in the bundle.
