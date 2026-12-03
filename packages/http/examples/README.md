# Lessons

[Русская версия](RUADME.md)

Every lesson solves one task with six tools: jext, `fetch`, `XMLHttpRequest`, axios, ky and ofetch. They all talk to
the same lesson server and return the same value, which a feature test checks for each lesson, so the comparison
stays honest. On the documentation site the lessons are `/api/http/guide/`, with the six variants as tabs.

Every variant handles a failure explicitly and in the same way: an error status becomes an `Error` with the status
line (`404 Not Found`), and an error without a response (the network, a timeout) is thrown as it is. jext returns the
error in `error` and the tab throws it (in the stream lessons its `for await` throws `HttpError` itself); fetch and XMLHttpRequest check the status; axios, ky and ofetch catch their
own error type (`AxiosError`, `HTTPError`, `FetchError`). The lessons of the Errors group look at each failure closer.

## Size

Measured by the Size tests (`packages/http/tests/Size/`) on 2026-12-03: jext as it is published (the built `dist`),
each package bundled for the browser with esbuild, minified and gzipped (level 9). CI fails when the core is over its budget of 4096 bytes, a
plugin adds more than 2048 bytes, or the core with every plugin is over 10240 bytes (HTTP-NFR-01). The other clients are
for comparison: the Size tests log ofetch, ky and axios; the rest were measured the same way on the same day.

| Package | min + gzip, KB |
| --- | --- |
| redaxios 0.5.1 (no retries, timeouts or hooks) | 0.92 |
| up-fetch 2.6.3 (no `.get()`/`.post()` or fluent request) | 1.64 |
| wretch 3.0.9, the core (retries are a middleware) | 1.74 |
| ofetch 2.0.0-alpha.3 | 2.33 |
| xior 0.8.5 | 3.18 |
| **`@metapraxis/jext-http`, the core** (JSON, text, timeouts) | **3.51** (3598 bytes) |
| ofetch 1.5.1 | 3.95 (4042 bytes) |
| @better-fetch/fetch 1.3.3 | 4.43 |
| **`@metapraxis/jext-http` + every plugin** (`use: all`, without `fast-xml-parser`) | **10.69** |
| ky 2.2.0 | 10.69 |
| axios 1.22.0 | 22.04 |

What each plugin adds to the core:

| Plugin | + KB |
| --- | --- |
| `sse` | 1.53 |
| `progress` | 1.04 |
| `dedupe` | 0.66 |
| `cache` | 1.39 |
| `schema` | 0.29 |
| `same-origin` | 0.18 |
| `retry` | 0.69 |
| `hooks` | 0.25 |
| `auth` | 0.33 |
| `queue` | 0.81 |
| `paginate` | 0.23 |
| `mock()`, answers for tests | 0.48 |
| `csv` | 0.28 |
| `binary` | 0.15 |
| `xml` | 0.14, plus `fast-xml-parser` |
| `ndjson` | 0.83 |
| `form` | 0.09 |
| `html` | 0.07 |
| `decoder()`, your own format | 0.15 |

`fast-xml-parser` is an optional peer dependency: only an app that imports the xml plugin installs it, and then the
bundle grows by about 21 KB. A bundler keeps only the plugins an app imports, so an app pays for what it uses.

## Speed

Measured by the Performance tests (`packages/http/tests/Performance/`) on 2026-12-02, Node 24: `fetch` answers from
memory, so the table shows the work of each client, not the network. Every variant returns the same value, the test
checks it. The median time of one request in µs, the middle of three runs (lower is better); the numbers move by
about 5% from run to run, so a smaller difference is a tie. Performance tests are logged and never fail CI.

| Scenario | fetch | **jext** | ofetch | ky | axios |
| --- | --- | --- | --- | --- | --- |
| GET, a small JSON object | 5.70 | **7.22** | 7.04 | 21.16 | 40.83 |
| GET, a JSON array of 5000 objects (412 KB) | 2071 | **2195** | 2703 | 2751 | 2828 |
| POST, a JSON body, the created object back | 13.79 | **15.65** | 16.14 | 48.72 | 76.29 |
| A client: base URL, `Authorization`, a `beforeRequest` hook | 8.84 | **11.34** | 11.68 | 32.37 | 54.08 |
| GET, a 404 with a JSON body | 5.79 | **10.07** | 16.96 | 42.28 | 170.38 |

jext reads JSON with `response.json()`, which is faster on a large body than `text()` and `JSON.parse`; an error
status is a value, not a thrown error, which is what makes the 404 cheap.

## Basics

- [Get a list of users](01.get.json/en.md)
- [Filter with query parameters](02.get.query/en.md)
- [Send a header](03.get.headers/en.md)
- [Read plain text](04.get.text/en.md)
- [Read an HTML page](05.get.html/en.md)
- [Check that a resource exists](06.head.exists/en.md)
- [Read a header of a successful response](07.get.total/en.md)

## Request body

- [Create a user with JSON](10.post.json/en.md)
- [Send a form as multipart](11.post.form-data/en.md)
- [Log in with a URL-encoded form](12.post.urlencoded/en.md)
- [Upload a file](13.post.file/en.md)
- [Replace a user with PUT](14.put.json/en.md)
- [Change one field with PATCH](15.patch.json/en.md)
- [Delete a user](16.delete.by-id/en.md)

## Errors

- [Read the error body of a 404](20.error.not-found/en.md)
- [Handle a server error](21.error.server/en.md)
- [Notice a broken connection](22.error.network/en.md)
- [Give up on a slow server](23.error.timeout/en.md)
- [Notice a broken JSON body](24.error.invalid-json/en.md)

## Formats

- [Read a CSV table](30.format.csv/en.md)
- [Read an XML document](31.format.xml/en.md)
- [Read NDJSON lines](32.format.ndjson/en.md)
- [Download an image as a Blob](33.format.blob/en.md)
- [Download a file attachment](34.format.attachment/en.md)
- [Read JSON sent as plain text](35.format.as/en.md)
- [Read a format of your application](36.format.custom/en.md)

## Schemas

- [Check the response with zod](40.schema.zod/en.md)
- [Check the response with valibot](41.schema.valibot/en.md)
- [See what did not match the schema](42.schema.mismatch/en.md)

## Client

- [Set the base URL once](50.client.base-url/en.md)
- [Send a token with every request](51.client.auth/en.md)
- [Renew an expired token](52.client.hooks.refresh-token/en.md)
- [Build a client on top of another](53.client.extend.nested/en.md)
- [Renew an expired token with the auth plugin](54.client.auth.refresh-token/en.md)

## Reliability

- [Retry a server error](60.retry.server-error/en.md)
- [Wait as long as Retry-After asks](61.retry.retry-after/en.md)
- [Cancel a request](62.abort.signal/en.md)
- [Send one request for identical ones](63.dedupe.parallel/en.md)
- [Keep a response for a minute](64.cache.ttl/en.md)
- [Load several users, two at a time](65.parallel.limit/en.md)

## Progress

- [Show upload progress](70.progress.upload/en.md)
- [Show download progress](71.progress.download/en.md)

## Streams

- [Read Server-Sent Events](80.sse.read/en.md)
- [Continue a stream after a drop](81.sse.reconnect/en.md)
- [Stream the reply to a POST](82.sse.post/en.md)
- [Read NDJSON lines as they arrive](83.ndjson.stream/en.md)

## Running the lessons

```sh
npm run examples:serve -w @metapraxis/jext-http   # the lesson server on http://localhost:4000
```

The server serves `__fixtures__/` and changes nothing: `POST`, `PUT`, `PATCH` and `DELETE` answer as if they changed
the users. Its only state are attempt counters for the reliability lessons, kept per path and `key` parameter, so each
run sends a new key. Every variant is a module with `export default async function run()`; call it from a page or a bundler
playground while the server runs. `npm run tests:feature` runs all variants against the server
(`packages/http/tests/Feature/Examples/`).
