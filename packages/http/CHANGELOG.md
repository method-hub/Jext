# @metapraxis/jext-http

## 0.1.0

### Minor Changes

- fb5b275: First public release under the `@metapraxis` npm scope. What it contains is listed below in "First public release".
- f266323: The cache plugin (`@metapraxis/jext-http/cache`) keeps GET responses in memory: `cache: { ttl, stale, limit }` on a client or a request answers from memory while a response is fresh, returns a stale one at once while a request refreshes it, revalidates with `ETag` and `Last-Modified` so a `304` returns the stored body, and drops the responses of a path after a POST, PUT, PATCH or DELETE to it succeeds. The options of a request now go over those of the client in one spread, so an explicit `undefined` turns off the value of the client.
- 393efaa: `decoder({ name, accepts, read })` from `@metapraxis/jext-http/decoder` adds a format of your app (YAML, TOML, your own Content-Type) to the decoder chain: chosen by Content-Type, by name with `.as(name)` and typed by the plugin, checked by `.schema()`.
- 7c9c5e5: Options of `fetch` on a client and a request (`init: { credentials: 'include' }`, `.init()`), your own `fetch` (`http.extend({ fetch })`), and the `Response` in a successful result: `{ data, error: null, response }`.
- 938d83b: The ndjson plugin adds `http.ndjson<T>(url)`: read NDJSON line by line while it arrives with `for await`, with `method`, `headers`, `query`, `body` and `signal` like `http.sse()`.
- 2d31f2f: The core is 3.9 KB min + gzip, smaller than ofetch, ky and axios: it reads JSON and text, and the other formats, `http.sse()`, progress and dedupe are plugins from subpath exports (`@metapraxis/jext-http/csv`, `/xml`, `/html`, `/ndjson`, `/form`, `/binary`, `/sse`, `/progress`, `/dedupe`, `/all`), installed with `http.extend({ use: [csv, sse] })`; the types of a client follow its plugins. Breaking: add the plugin a feature needs, and install `fast-xml-parser` (now an optional peer dependency) for the xml plugin. Without its plugin a feature gives `HttpError('No plugin adds "<feature>": …')`.
- c35f861: Move schema validation into the `schema` plugin (`@metapraxis/jext-http/schema`): the core shrinks from 3.95 KB to 3.73 KB min + gzip. Breaking: `.schema()` and the `schema` option need `http.extend({ use: [schema] })`; without the plugin TypeScript has no `.schema()` and a JavaScript caller gets `HttpError('No plugin adds "schema": …')`. `ValidationError` and the schema types stay in the core, and `all` and the UMD file include the plugin.

### Patch Changes

- d556403: A response whose body turns out to be empty without `Content-Length` (a chunked empty body, as a plain Node server sends for `res.writeHead(401).end()`) and that no decoder accepts now gives `null` instead of an empty `ArrayBuffer`, in `data` and in `error.data`.
- f6b5db7: Faster requests: a client without hooks skips them, a request without a timeout and retries goes straight to `fetch`, JSON is detected without waiting a turn of the event loop, and headers are built only when there are any. A request now costs as much as with ofetch, about three times less than with ky and five times less than with axios.
- e1e080d: The build shortens private member names: the core is 3.84 KB min + gzip (was 3.93), every plugin 7.04 KB. Fixed: in the built package two plugins' decoders could overwrite each other, so a CSV or other plugin format came back as text.
- 0c7b17d: The core is 60 bytes smaller (3.88 KB min + gzip), with the same behaviour.
- 89e7f33: A request ended by the caller's `AbortSignal.timeout()` now reports `The request timed out` instead of `The request timed out after 0 ms` (or the timeout of an attempt that did not fire).
- fb5b275: `dist/index.umd.js` works on its own in a `<script>` tag: http bundles `fast-xml-parser`, and `@metapraxis/jext` bundles both packages, instead of failing on a missing global or `require`.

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
