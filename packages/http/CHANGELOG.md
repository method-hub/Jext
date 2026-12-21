# @metapraxis/jext-http

## 0.1.0

### Minor Changes

- fb5b275: First public release under the `@metapraxis` npm scope. What it contains is listed below in "First public release".
- 8d1faea: Four new plugins: `auth` signs every request with a token and renews it once after a 401 (one renewal for parallel 401s), `queue` limits the requests in flight and their rate, `paginate` adds `.paginate()` to walk the pages of a request by the `Link` header or a cursor, and `mock(routes)` answers requests from routes instead of the network for tests.
- f266323: The cache plugin (`@metapraxis/jext-http/cache`) keeps GET responses in memory: `cache: { ttl, stale, limit }` on a client or a request answers from memory while a response is fresh, returns a stale one at once while a request refreshes it, revalidates with `ETag` and `Last-Modified` so a `304` returns the stored body, and drops the responses of a path after a POST, PUT, PATCH or DELETE to it succeeds. The options of a request now go over those of the client in one spread, so an explicit `undefined` turns off the value of the client.
- 8da7a00: New `charset` plugin (`@metapraxis/jext-http/charset`, also in `all`): a text body in the charset its `Content-Type` declares (`windows-1251`, `koi8-r`, `shift_jis`…) is decoded in that charset instead of UTF-8, for every format and for the error body.
- 393efaa: `decoder({ name, accepts, read })` from `@metapraxis/jext-http/decoder` adds a format of your app (YAML, TOML, your own Content-Type) to the decoder chain: chosen by Content-Type, by name with `.as(name)` and typed by the plugin, checked by `.schema()`.
- 7c9c5e5: Options of `fetch` on a client and a request (`init: { credentials: 'include' }`, `.init()`), your own `fetch` (`http.extend({ fetch })`), and the `Response` in a successful result: `{ data, error: null, response }`.
- 5b190b1: Hooks move into the hooks plugin: the `hooks` option needs `http.extend({ use: [hooks] })` from `@metapraxis/jext-http/hooks`; the core shrinks to 3.12 KB. The size budget of one plugin is now 2 KB.
- b3e34c8: Dedupe and the cache never share a response between requests with other `credentials`, `mode`, `cache` or `redirect`; a client with the cache plugin gets `clearCache()` for sign-in and sign-out; an aborted signal fails a cache hit; a caller of a shared request can abort while the body is coming; the signal of a `Request` object works with a client timeout.
- 938d83b: The ndjson plugin adds `http.ndjson<T>(url)`: read NDJSON line by line while it arrives with `for await`, with `method`, `headers`, `query`, `body` and `signal` like `http.sse()`.
- 2d31f2f: The core is 3.9 KB min + gzip, smaller than ofetch, ky and axios: it reads JSON and text, and the other formats, `http.sse()`, progress and dedupe are plugins from subpath exports (`@metapraxis/jext-http/csv`, `/xml`, `/html`, `/ndjson`, `/form`, `/binary`, `/sse`, `/progress`, `/dedupe`, `/all`), installed with `http.extend({ use: [csv, sse] })`; the types of a client follow its plugins. Breaking: add the plugin a feature needs, and install `fast-xml-parser` (now an optional peer dependency) for the xml plugin. Without its plugin a feature gives `HttpError('No plugin adds "<feature>": …')`.
- aebc319: Add `.unwrap()` (the data, or the error thrown), `.as('response')` (the `Response` with its body not read), `undefined` in `.headers()` and `extend({ headers })` to remove a header of the client, `HttpError.toJSON()` for logs, and `ExtraRequestInit` to declare fields of `fetch` such as `dispatcher` or `next`.
- aebc319: The queue plugin adds `api.all()`, `api.allSettled()`, `api.any()` and `api.race()`: a group of requests, as an array or an object, with its own `limit`, `rate`, `signal`, `timeout` and `onProgress`; the rest are cancelled once the group has its result. A second `.signal()` on a request now adds to the first instead of replacing it.
- 057348f: Retries move into the retry plugin: `.retry()` and the `retry` option need `http.extend({ use: [retry] })` from `@metapraxis/jext-http/retry`; the core shrinks from 3.94 KB to 3.33 KB. `http` is marked pure, so a bundle that imports only types or `HttpError` drops the client.
- 0fd5006: The same-origin plugin (`@metapraxis/jext-http/same-origin`) adds `sameOrigin: true`: an absolute URL that leads to another origin than `baseUrl` fails with an `HttpError` and is not sent, so the headers of the client never reach another server.
- c35f861: Move schema validation into the `schema` plugin (`@metapraxis/jext-http/schema`): the core shrinks from 3.95 KB to 3.73 KB min + gzip. Breaking: `.schema()` and the `schema` option need `http.extend({ use: [schema] })`; without the plugin TypeScript has no `.schema()` and a JavaScript caller gets `HttpError('No plugin adds "schema": …')`. `ValidationError` and the schema types stay in the core, and `all` and the UMD file include the plugin.
- 759b9f8: retry: a `Retry-After` longer than 60 seconds is no longer waited for; the 503 or 429 is the result at once (ADR 0032).

### Patch Changes

- cc26e8a: The cache drops stored responses after a change sent as a `Request` object or with a progress listener, never stores a GET that answers after a change, deletes an entry when a `200` comes with `Cache-Control: no-store`, and gives the first caller the real response with its `url` and `redirected`.
- 919944f: Dedupe joins only requests with the same `timeout` and `retry`: a request with a shorter timeout or other retries is sent on its own instead of taking the settings of the first caller.
- d556403: A response whose body turns out to be empty without `Content-Length` (a chunked empty body, as a plain Node server sends for `res.writeHead(401).end()`) and that no decoder accepts now gives `null` instead of an empty `ArrayBuffer`, in `data` and in `error.data`.
- f6b5db7: Faster requests: a client without hooks skips them, a request without a timeout and retries goes straight to `fetch`, JSON is detected without waiting a turn of the event loop, and headers are built only when there are any. A request now costs as much as with ofetch, about three times less than with ky and five times less than with axios.
- 1c8f4b8: A `ReadableStream` body is sent with `duplex: 'half'`, so `.body(stream)` works in Node and Chromium, and such a request is not repeated; a request the caller aborted is not repeated whatever the reason of the abort; a negative `Retry-After` falls back to the delay; the body of a response an `afterResponse` hook replaced is cancelled.
- 9ecfe9b: A grouped request cancelled while it waited for `rate` now ends with the error `send()` gives ("The request got no response" or "The request timed out"), and a queue with `rate` keeps one timer instead of one per waiting request.
- d61339b: `api.all()` and the other groups start a request at once when the queue has a free place, and skip the queue entirely without `limit` and `rate`.
- 9ecfe9b: The hooks plugin joins the hooks of a client once, at its first request, and does not await a hook that returns at once: running the hooks costs about half as much. A hook pushed into an array after the first request no longer runs; add hooks with `extend()`.
- 519a33c: JSON is recognised by its whole media type: `application/jsonl` and `application/jsonlines` now go to the ndjson plugin (an array of values) or come as text, instead of failing as JSON.
- aebc319: A response without Content-Type whose body is JSON is parsed once instead of twice.
- e1e080d: The build shortens private member names: the core is 3.84 KB min + gzip (was 3.93), every plugin 7.04 KB. Fixed: in the built package two plugins' decoders could overwrite each other, so a CSV or other plugin format came back as text.
- 0c7b17d: The core is 60 bytes smaller (3.88 KB min + gzip), with the same behaviour.
- f98d46a: Server-Sent Events follow the WHATWG format: an `id:` or `retry:` in a block without `data:` takes effect, an empty `id:` clears `Last-Event-ID`, the events of a new connection keep the last id, and only `text/event-stream` (not `text/event-streaming`) is an event stream; a `for await` over events or NDJSON values that stops early closes the connection, also for an event stream read through `get()`.
- 89e7f33: A request ended by the caller's `AbortSignal.timeout()` now reports `The request timed out` instead of `The request timed out after 0 ms` (or the timeout of an attempt that did not fire).
- 601d766: A timeout while the body is read says `The request timed out after N ms` and keeps the status and the response; a `Request` object is cloned for every attempt, so a retry sends its body again; a `Retry-After` or `retry:` longer than a timer holds is not waited for instead of repeating at once; a download listener of the progress plugin goes through the `fetch` of the client; `.query()` after a path that ends with `&` starts the query with `?`.
- b5e45e9: Reduce the cost of decoding responses without Content-Type and running concurrency-limited request groups.
- 2888a71: A JSON body without Content-Type is read once, without a copy, with the plugins installed too: their decoders say they need a Content-Type.
- c15780f: paginate: a walk whose next link points to a page it has already read ends there instead of sending requests forever.
- e0465e3: queue: a retry of the retry plugin now waits for `rate` like a new request, so retries no longer send more requests than the rate allows (#94).
- 37bbbeb: A timeout now ends the attempt on time even when a custom `fetch` ignores the abort signal and never settles.
- fb5b275: `dist/index.umd.js` works on its own in a `<script>` tag: http bundles `fast-xml-parser`, and `@metapraxis/jext` bundles both packages, instead of failing on a missing global or `require`.
- 2466365: xml: a malformed XML body now gives an `HttpError` with the status of the response instead of a partly parsed object (#97).

## First public release

An HTTP client that returns the response already decoded by its Content-Type, as `{ data, error }`, and never throws.

- Requests: `http.get/head/delete/post/put/patch(url, options?)` return a request object that is sent when awaited,
  with `.headers()`, `.query()`, `.signal()`, `.keepalive()` and `.body()` (objects go as JSON); every setting can
  also be passed as an options object (`packages/http/adr/0005`). `http.send(url, init, options?)` stays for plain
  `fetch` arguments.
- Results: `{ data, error }`. 4xx/5xx, network errors, timeouts and undecodable bodies come back as `HttpError` with
  `status`, `response`, the decoded error body in `data` and `cause` (`packages/http/adr/0004`).
- Decoding by Content-Type: JSON, NDJSON, XML (`fast-xml-parser`), HTML, text, CSV/TSV (`string[][]`), `FormData`,
  `URLSearchParams`, media and PDF (`Blob`), binary, Server-Sent Events, and `null` for empty responses
  (`packages/http/adr/0002`). `.as(format)` picks the decoder instead, and the type of `data` follows it
  (`packages/http/adr/0006`).
- `.schema(schema)` validates the data with any Standard Schema v1 object (Zod, Valibot, ArkType…) and infers its
  type; a mismatch returns `ValidationError` with `issues` and `value`.
- Clients: `http.extend({ baseUrl, headers, timeout, retry, dedupe, hooks })` returns a new client; `beforeRequest`
  and `afterResponse` hooks run around every request (`packages/http/adr/0007`, `0010`).
- Reliability: `.timeout(ms)`, `.retry(n | { limit, methods, statuses, delay })` with `Retry-After`, and `.dedupe()`
  for identical GET and HEAD requests in flight.
- Progress: `.onUploadProgress()` (through `XMLHttpRequest`) and `.onDownloadProgress()` report
  `{ loaded, total?, percent? }` (`packages/http/adr/0008`).
- Streams: `http.sse(url, options?)` reads server events with `for await`, GET or POST, with
  `.reconnect()` and `Last-Event-ID`, `.json<T>()` for JSON data (`packages/http/adr/0009`).
- The request, option, result and error types are exported for annotations.
- 40 lessons solve the same task with jext, `fetch`, `XMLHttpRequest`, axios, ky and ofetch side by side
  (`/api/http/guide/` on the site), each checked by a test.
- JSDoc with `@example` on the public API.
