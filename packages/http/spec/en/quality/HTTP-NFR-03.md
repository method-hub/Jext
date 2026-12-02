# HTTP-NFR-03. Per-request overhead

[Русская версия](../../ru/quality/HTTP-NFR-03.md)

`SHOULD` · `planned`

The work jext adds to one request (building it, the hooks, decoding) is measured against ky, ofetch and axios with a
mocked `fetch` and is not slower.
