# HTTP-REQ-05. The body is encoded by its value

[Русская версия](../../ru/requests/HTTP-REQ-05.md)

`MUST` · `done`

`body()` chooses the encoding from the value: `FormData`, `URLSearchParams`, `Blob`, buffers, streams and strings are
sent as they are; any other value is sent as JSON with `Content-Type: application/json`, unless the caller set
Content-Type. A `ReadableStream` is sent with `duplex: 'half'`, which `fetch` requires for a streamed body in Node and
Chromium, by `send()` and by the streams of `http.sse()` and `http.ndjson()` alike.

Proved by:

- [Unit: Encoder](../../../tests/Unit/Request/Encoder/)
- [Feature: Http.post.stream](../../../tests/Feature/Http/Http.post.stream.test.ts),
  [Http.ndjson.stream.upload](../../../tests/Feature/Http/Http.ndjson.stream.upload.test.ts)
- lesson [10.post.json](../../../examples/10.post.json/en.md)
- lesson [11.post.form-data](../../../examples/11.post.form-data/en.md)
- lesson [12.post.urlencoded](../../../examples/12.post.urlencoded/en.md)
- lesson [13.post.file](../../../examples/13.post.file/en.md)
