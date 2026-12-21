# HTTP-NFR-03. Per-request overhead

[Русская версия](../../ru/quality/HTTP-NFR-03.md)

`SHOULD` · `done`

The work jext adds to one request (building it, the hooks, decoding) is measured against ky, ofetch and axios with a
mocked `fetch` and is not slower.

Measured on 2026-12-02, Node 24, `fetch` answering from memory, the median of one request in µs (the middle of three
runs): a small JSON object, jext 7.22, ofetch 7.04, ky 21.16, axios 40.83; a JSON array of 412 KB, jext 2195, ofetch
2703; a POST with a JSON body, jext 15.65, ofetch 16.14; a client with a base URL, a header and a `beforeRequest` hook,
jext 11.34, ofetch 11.68; a 404 with a JSON body, jext 10.07, ofetch 16.96.

Local Node 24.22.3 measurements on 2026-12-03, in µs. The baseline column uses the median of five run medians on `d61339b`. The remaining columns use the median of three run medians on the updated code.

| Scenario | Jext before | Jext after | ofetch | ky | axios | fetch |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Eight GETs, limit four | 50.08 | 41.30 | 42.28 | 195.08 | 455.29 | 33.46 |
| 200 JSON records, no Content-Type | 74.81 | 68.67 | 70.08 | 95.12 | 116.22 | 65.78 |

Groups use bounded workers. The final eligible JSON decoder reads untyped bytes once. Results within roughly 5% should be interpreted as comparable.
The tests log the table and do not gate CI ([Lessons › Speed](../../../examples/README.md#speed)).

Proved by:

- [Performance: Http.get.json.small](../../../tests/Performance/Http/Http.get.json.small.perf.test.ts)
- [Performance: Http.get.json.large](../../../tests/Performance/Http/Http.get.json.large.perf.test.ts)
- [Performance: Http.post.json](../../../tests/Performance/Http/Http.post.json.perf.test.ts)
- [Performance: Http.get.client](../../../tests/Performance/Http/Http.get.client.perf.test.ts)
- [Performance: Http.get.error.not-found](../../../tests/Performance/Http/Http.get.error.not-found.perf.test.ts)
- [Performance: Http.get.json.untyped](../../../tests/Performance/Http/Http.get.json.untyped.perf.test.ts)
- [Performance: Http.all.limit](../../../tests/Performance/Http/Http.all.limit.perf.test.ts)
