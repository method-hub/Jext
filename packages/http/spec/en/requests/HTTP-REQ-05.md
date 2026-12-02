# HTTP-REQ-05. The body is encoded by its value

[Русская версия](../../ru/requests/HTTP-REQ-05.md)

`MUST` · `done`

`body()` chooses the encoding from the value: `FormData`, `URLSearchParams`, `Blob`, buffers, streams and strings are
sent as they are; any other value is sent as JSON with `Content-Type: application/json`, unless the caller set
Content-Type.

Proved by:

- [Unit: Encoder](../../../tests/Unit/Request/Encoder/)
- lesson [10.post.json](../../../examples/10.post.json/en.md)
- lesson [11.post.form-data](../../../examples/11.post.form-data/en.md)
- lesson [12.post.urlencoded](../../../examples/12.post.urlencoded/en.md)
- lesson [13.post.file](../../../examples/13.post.file/en.md)
