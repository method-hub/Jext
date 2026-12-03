# Tests

[Русская версия](../ru/tests.md)

| Type | Files | What they check |
| --- | --- | --- |
| Unit | `tests/Unit/Parsers/<Name>Parser/<Name>Parser.<method>.<case>.test.ts`, `Unit/Root/Root.<method>.<case>.test.ts`, `Unit/Root/Picker/…`, `Unit/Root/Kit/…`, `Unit/Http/Http.<method>.<case>.test.ts`, `Unit/Request/<Class>/…`, `Unit/Error/<Class>/…`, `Unit/Delivery/<Class>/…`, `Unit/Transport/<Class>/…` | one decoder, the chain, `Picker`, the facade, the request object (with a stub `Sender`), `Encoder`, `QueryString`, the errors; no `fetch` except a `vi.spyOn` in `Unit/Http` |
| Feature | `tests/Feature/Http/Http.<case>.test.ts` | `http` (with the plugin the case needs: `http.extend({ use: [csv] })`; `Http.core.*` without plugins) end to end against a `node:http` server started by the file, without mocks ([ADR 0014](../../../../.github/docs/adr/en/0014-feature-tests-without-mocks.md)) |
| Feature | `tests/Feature/Examples/Examples.<subject>.<case>.test.ts` | each lesson in `examples/`: its six variants against the lesson server return the same value |
| Integration | `tests/Integration/Http/Http.<method>.<case>.test.ts` | real requests to a `node:http` server started by the file in `beforeAll` ([ADR 0003](../../adr/en/0003-local-test-server.md)); fixtures stay in `tests/Integration/__fixtures__` |
| Feature | `tests/Feature/Dist/Dist.plugins.test.ts` | the built package (`vite build --mode size` into a temporary folder) with every plugin against a `node:http` server: a format of a plugin, an error status, dedupe and a stream, so a build step such as shortening private names cannot break it ([ADR 0013](../../adr/en/0013-private-names.md)) |
| Size | `tests/Size/Http/Http.core.size.test.ts`, `Http.all.size.test.ts` | the core (`http` without plugins) as it is published: built with `vite build --mode size` into a temporary folder, then bundled with esbuild for the browser, minified and gzipped, stays within 4096 bytes; the core with every plugin (without `fast-xml-parser`, an optional peer dependency) within 12288 bytes and each plugin within 2048 bytes over the core; ofetch, ky and axios are measured and logged next to it ([ADR 0016](../../../../.github/docs/adr/en/0016-size-tests.md), [ADR 0018](../../../../.github/docs/adr/en/0018-size-budgets.md), [HTTP-NFR-01](../../spec/en/quality/HTTP-NFR-01.md)) |
| Performance | `tests/Performance/Http/Http.<method>.<case>.perf.test.ts` | the time of one request of jext next to `fetch`, ky, ofetch and axios with [tinybench](https://github.com/tinylibs/tinybench), `fetch` answering from memory so the table shows the work of each client: a small and a large JSON body, a POST, a client with a base URL, a header and a hook, a 404, JSON without `Content-Type`, eight requests of `api.all()` four at a time; every variant must return the same value. Run with `npm run tests:performance`; the table is logged, CI never fails on it ([HTTP-NFR-03](../../spec/en/quality/HTTP-NFR-03.md)) |

Every file is one scenario. Negative cases sit next to the positive ones: a parser rejects a foreign type,
`wrap` rejects a broken body (invalid JSON or NDJSON, a multipart boundary mismatch), an SSE stream fails in the
middle, a parser in the chain throws, `fetch` rejects or is aborted, the server drops the connection, sends less
than `Content-Length` or is not listening, the body is not in the format chosen by `.as()`, the data does not
pass the schema or the schema throws, XHR fails or is aborted, a stream body is given to XHR, an attempt times out, retries run out, the caller aborts during the wait
before a repeat, `http.sse()` gets an error status, a response that is not an event stream or data that is not
JSON, a stream drops without reconnects or runs out of them, a hook throws, a caller of a shared request aborts.
`EventStream` tests use a stub `Streamer`. `npm run tests:http` runs them all from the root;
`npm run tests:size:http` runs the size tests and prints every size they measured. A test that needs a plugin
imports it as an app does, `@metapraxis/jext-http/<name>`; the alias points at `plugins/<name>.ts`.
