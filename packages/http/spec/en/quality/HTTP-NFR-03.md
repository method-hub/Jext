# HTTP-NFR-03. Per-request overhead

[Русская версия](../../ru/quality/HTTP-NFR-03.md)

`SHOULD` · `done`

The work jext adds to one request (building it, the hooks, decoding) is measured against ky, ofetch and axios with a
mocked `fetch` and is not slower.

Measured on 2026-12-02, Node 24, `fetch` answering from memory, the median of one request in µs (the middle of three
runs): a small JSON object, jext 7.22, ofetch 7.04, ky 21.16, axios 40.83; a JSON array of 412 KB, jext 2195, ofetch
2703; a POST with a JSON body, jext 15.65, ofetch 16.14; a client with a base URL, a header and a `beforeRequest` hook,
jext 11.34, ofetch 11.68; a 404 with a JSON body, jext 10.07, ofetch 16.96. A difference under about 5% is the noise
of a run. The tests log the table and do not gate CI ([Lessons › Speed](../../../examples/README.md#speed)).

Proved by:

- [Performance: Http.get.json.small](../../../tests/Performance/Http/Http.get.json.small.perf.test.ts)
- [Performance: Http.get.json.large](../../../tests/Performance/Http/Http.get.json.large.perf.test.ts)
- [Performance: Http.post.json](../../../tests/Performance/Http/Http.post.json.perf.test.ts)
- [Performance: Http.get.client](../../../tests/Performance/Http/Http.get.client.perf.test.ts)
- [Performance: Http.get.error.not-found](../../../tests/Performance/Http/Http.get.error.not-found.perf.test.ts)
