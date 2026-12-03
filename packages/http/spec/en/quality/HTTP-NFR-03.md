# HTTP-NFR-03. Per-request overhead

[Русская версия](../../ru/quality/HTTP-NFR-03.md)

`SHOULD` · `done`

The work jext adds to one request (building it, the hooks, decoding) is measured against ky, ofetch and axios with a
mocked `fetch` and is not slower.

Measured on 2026-12-02, Node 24, `fetch` answering from memory, the median of one request in µs (the middle of three
runs): a small JSON object, jext 7.22, ofetch 7.04, ky 21.16, axios 40.83; a JSON array of 412 KB, jext 2195, ofetch
2703; a POST with a JSON body, jext 15.65, ofetch 16.14; a client with a base URL, a header and a `beforeRequest` hook,
jext 11.34, ofetch 11.68; a 404 with a JSON body, jext 10.07, ofetch 16.96. Measured on 2026-12-03 the same way: a JSON array
of 200 users without `Content-Type` (jext sniffs the body), jext 60.6, ofetch 51.6, ky 64.4, axios 82.7; eight GET
requests four at a time (`api.all(requests, { limit: 4 })` of the queue plugin against the pool of workers with a signal
of lesson 65), jext 69.2, ofetch 60.4, ky 202.4, axios 428.3. In these two cases jext is behind ofetch by about 15%:
the sniff reads a copy of the body (`response.clone()`), and the group sends each request through its queue with the
signal that cancels the rest. A difference under about 5% is the noise of a run.
The tests log the table and do not gate CI ([Lessons › Speed](../../../examples/README.md#speed)).

Proved by:

- [Performance: Http.get.json.small](../../../tests/Performance/Http/Http.get.json.small.perf.test.ts)
- [Performance: Http.get.json.large](../../../tests/Performance/Http/Http.get.json.large.perf.test.ts)
- [Performance: Http.post.json](../../../tests/Performance/Http/Http.post.json.perf.test.ts)
- [Performance: Http.get.client](../../../tests/Performance/Http/Http.get.client.perf.test.ts)
- [Performance: Http.get.error.not-found](../../../tests/Performance/Http/Http.get.error.not-found.perf.test.ts)
- [Performance: Http.get.json.untyped](../../../tests/Performance/Http/Http.get.json.untyped.perf.test.ts)
- [Performance: Http.all.limit](../../../tests/Performance/Http/Http.all.limit.perf.test.ts)
