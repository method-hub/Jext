# @metapraxis/jext-http: decision records

[Русская версия](../ru/README.md)

Decisions that affect only `@metapraxis/jext-http`. Repository-wide decisions: [.github/docs/adr](../../../../.github/docs/adr/en/README.md).

| No. | Decision | Status |
| --- | --- | --- |
| [0001](0001-parser-chain.md) | Responses are decoded by a Chain of Responsibility | accepted |
| [0002](0002-built-in-parsers.md) | Built-in parsers, their order and return types | accepted |
| [0003](0003-local-test-server.md) | Integration tests run against a local server | accepted |
| [0004](0004-result-instead-of-exceptions.md) | `send()` returns `{ data, error }` and never throws | accepted |
| [0005](0005-request-object.md) | Method helpers return a lazy, immutable request object | accepted |
| [0006](0006-format-and-schema.md) | `.as(format)` picks the decoder, `.schema()` validates through Standard Schema | accepted |
| [0007](0007-extend-timeout-retry.md) | `extend()` makes a new client, `.timeout()` limits each attempt, `.retry()` repeats idempotent requests | accepted |
| [0008](0008-transport-and-progress.md) | Transports behind one interface, XHR for upload progress, progress without a known size | accepted |
| [0009](0009-server-events.md) | `http.sse()` returns a stream object read with `for await`, reconnects on a drop, `data` is a string | accepted |
| [0010](0010-hooks-and-dedupe.md) | Client hooks around every request, `dedupe` shares identical GET and HEAD requests in flight | accepted |
| [0011](0011-lessons-compare-tools.md) | Lessons compare jext with fetch, XMLHttpRequest, axios, ky and ofetch against a lesson server | accepted |
| [0012](0012-plugins.md) | A core of JSON and text, everything else in plugins installed with `extend({ use })` | accepted |
| [0013](0013-private-names.md) | The build shortens private member names, the Size tests measure the built package | accepted |
| [0014](0014-ndjson-stream.md) | `http.ndjson()` reads NDJSON line by line, without reconnects | accepted |
| [0015](0015-request-fast-path.md) | A fast path for plain requests, paid for with 70 bytes of the core | accepted |
| [0016](0016-custom-decoders.md) | `decoder()`, a public API for the formats of an application | accepted |
| [0017](0017-fetch-options-and-response.md) | Options of `fetch`, your own `fetch`, and the response in a successful result | accepted |
| [0018](0018-cache-plugin.md) | The cache plugin and a chain of sharings | accepted |
| [0019](0019-schema-plugin.md) | Validation moves into the schema plugin | accepted |
| [0020](0020-isolation-and-cancellation.md) | The key of shared requests, `clearCache()` and the abort on every path | accepted |
| [0021](0021-same-origin-plugin.md) | The same-origin plugin keeps requests on the origin of `baseUrl` | accepted |
| [0022](0022-cache-consistency.md) | What the cache stores, what it drops and the first response | accepted |
| [0023](0023-timeouts-retries-requests.md) | A timeout while the body is read, retries of `Request` objects and waits a timer cannot hold | accepted |
| [0024](0024-retry-plugin.md) | Retries move into the retry plugin | accepted |
| [0025](0025-hooks-plugin.md) | Hooks move into the hooks plugin | accepted |
| [0026](0026-plugin-budget.md) | The budget of a plugin is 2 KB | accepted |
| [0027](0027-auth-queue-paginate-mock-plugins.md) | The auth, queue, paginate and mock plugins | accepted |
| [0028](0028-request-dx.md) | unwrap, the raw response, removed headers, JSON errors, extra fetch fields | accepted |
| [0029](0029-request-groups.md) | Groups of requests: all, allSettled, any, race | accepted |
| [0030](0030-all-budget.md) | The budget of the core with every plugin is 12 KB | accepted |
| [0031](0031-speed-for-core-bytes.md) | 241 bytes of the core for the speed of groups and of JSON without Content-Type | accepted |
| [0032](0032-retry-after-ceiling.md) | A Retry-After longer than 60 seconds is not waited for | accepted |
| [0033](0033-charset-plugin.md) | Charsets other than UTF-8: the charset plugin and the `recode` extension point | accepted |
| [0034](0034-error-body-format.md) | `errorAs` picks the decoder of an error body | proposed |
