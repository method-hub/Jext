# Lessons: `examples/`

[Русская версия](../ru/lessons.md)

Every lesson solves one task six times: with jext, `fetch`, `XMLHttpRequest`, axios, ky and ofetch. The variants
talk to one lesson server, and a feature test checks that all six return the same value, so the comparison on the
site cannot quietly go wrong ([ADR 0011](../../adr/en/0011-lessons-compare-tools.md)).

## The files and what each one does

```text
examples/
├── README.md, RUADME.md      # the list of lessons by group, in English and Russian; the site builds its menu from them
├── package.json              # { "type": "module" }, so Node runs serve.ts and server.ts as ES modules
├── api.ts                    # API = 'http://localhost:4000', the address every variant builds its URLs from;
│                             # useApi(origin) points the lessons at another server
├── server.ts                 # createLessonServer(fixtures): the node:http server of the lessons
├── serve.ts                  # npm run examples:serve -w @metapraxis/jext-http: starts that server on port 4000
├── __fixtures__/             # users.json, robots.txt, about.html, broken.json, report.csv, books.xml, events.ndjson,
│                             # logo.png, settings.json
└── NN.<subject>.<case>/      # one lesson
    ├── en.md, ru.md          # the explanation; the line <!-- @variants --> becomes the six tabs
    └── jext.ts, fetch.ts, xhr.ts, axios.ts, ky.ts, ofetch.ts   # export default async function run()
```

The folder name follows the rule of test files: every dot is a scope. `NN` orders the lessons and groups them by
tens: `0x` basics, `1x` request body, `2x` errors, `3x` formats, `4x` schemas, `5x` clients, `6x` reliability
(retries, cancelling, sharing requests), `7x` progress, `8x` Server-Sent Events. A variant is self-contained: it
declares its own types and helpers and imports only its tool (for jext: the core and the plugins the lesson needs,
installed with `http.extend({ use: [...] })` at the top of the file), the schema library of the lesson (zod,
valibot) and `API`, so the tab on the site shows everything the reader needs.

## The lesson server

`createLessonServer(fixtures)` returns a `node:http` server that is not listening yet. It changes nothing: a write
answers as if it changed the users, and the next request sees the fixture again. Its only state are the attempt
counters of the reliability lessons, one per path and `key` query parameter (`count(exchange)`): a variant sends a
new random key, so six variants and repeated runs never share a count. Every answer allows any origin,
method and header (CORS), so the variants also work from a page on another port.

| Route | Answer | Lessons |
| --- | --- | --- |
| `GET /users?role=&limit=` | the users from `users.json`, filtered | 01, 02 |
| `GET /users/:id`, `HEAD /users/:id` | one user, or 404 `{ message }` | 06, 20, 40–42, 50 |
| `POST /users` | 201, the JSON body with the next id | 10 |
| `PUT /users/:id`, `PATCH /users/:id` | the body (merged into the user for `PATCH`) | 14, 15 |
| `DELETE /users/:id` | 204 without a body | 16 |
| `GET /me` | the first user with `Authorization: Bearer secret-token`, 401 otherwise | 03, 51, 52 |
| `POST /login` | `{ token }` for `alice` / `wonderland` in a URL-encoded form, 401 otherwise | 12, 52 |
| `POST /feedback`, `POST /files` | the fields of a multipart or URL-encoded form; a file as `{ name, size, type }` | 11, 13 |
| `GET /robots.txt`, `/about.html`, `/broken.json` | the fixture with its `Content-Type` | 04, 05, 24 |
| `GET /reports/daily` | 500 with a text body | 21 |
| `GET /drop` | closes the connection without an answer | 22 |
| `GET /slow` | answers after one second | 23 |
| `GET /report.csv`, `/books.xml`, `/events.ndjson`, `/logo.png` | the fixture with its `Content-Type` | 30–33 |
| `GET /export` | `report.csv` with `Content-Disposition: attachment` | 34 |
| `GET /settings` | `settings.json` sent as `text/plain` | 35 |
| `GET /echo/headers` | `{ app, authorization }`: the `X-App` and `Authorization` headers that arrived | 51, 53 |
| `GET /flaky?key=` | 503 `{ message }` for the first two attempts of a key, then `{ attempt }` | 60 |
| `GET /busy?key=` | 429 with `Retry-After: 1` for the first attempt of a key, then `{ attempt }` | 61 |
| `GET /counter?key=` | `{ hits }`, the number of requests for the key so far, after 100 ms | 62, 63 |
| `POST /upload` | `{ received }`, the number of bytes in the body | 70 |
| `GET /download` | 256 KiB of `application/octet-stream` with `Content-Length` | 71 |
| `GET /events` | three events, then the end of the stream | 80 |
| `GET /ticker` | event `1`, then a broken connection; with `Last-Event-ID: 1` events `2`, `3` and the end | 81 |
| `POST /chat` | `{ prompt }` → events with pieces of the reply as `{ text }` | 82 |
| `OPTIONS *` | the CORS preflight | 03, 10, 14–16 |

## How a lesson is checked

```mermaid
sequenceDiagram
    participant T as Examples.get.json.test.ts
    participant S as createLessonServer
    participant V as jext.ts … ofetch.ts
    T->>S: listen(0) in beforeAll
    T->>T: useApi(origin): API → http://127.0.0.1:port
    loop it.each over six variants
        T->>V: run()
        V->>S: the request of the lesson
        S-->>V: the answer from __fixtures__
        V-->>T: the value
        T->>T: expect(actual).toEqual(expected)
    end
    T->>S: close() in afterAll
```

1. The test starts the server on a free port, so lesson tests run in parallel and never collide with a server
   started by hand on port 4000.
2. `useApi(origin)` from `examples/api` sets `API` to the address of that server: no mocks, like every feature test
   (ADR 0014 of the repository). `API` is an exported `let`, a live binding, so the variants read the new address when
   they build a URL, after `beforeAll` has set it.
3. `it.each` runs the six variants with one expected value written in the test. One failing tab fails the lesson.
4. Lesson tests start with `// @vitest-environment jsdom-with-fetch`, so they run in jsdom
   (`tests/support/jsdom-with-fetch.ts`), where `XMLHttpRequest` exists and `fetch` is Node's.
   jsdom's `XMLHttpRequest` accepts only jsdom's own `FormData`, `Blob` and `URLSearchParams`, so the form lessons
   (11, 13) give the XMLHttpRequest and axios variants the jsdom classes the environment keeps in `jsdomBodies`.
   A browser has one of each and needs nothing of the kind.
5. ky and ofetch are published as ES modules only; Vitest loads them as they are. `@metapraxis/jext-http` resolves
   to `packages/http/index.ts` through the aliases of `vitest.config.ts` and `tsconfig.json`.
6. A client lesson (5x) creates its client when the module loads (`axios.create({ baseURL: API })`), before
   `beforeAll` has set `API`. Its test imports each variant inside the `it`, after the server listens:
   `` await import(`../../../examples/50.client.base-url/${file}`) ``.
7. A tool that cannot do the task at all returns `null`, and a comment in its file says why and what to use instead.
   The test marks it in a third column, `[label, run, supported]`, and expects `supported ? value : null`. Only lesson
   70 has such tabs: fetch, ky and ofetch report no upload.
8. jsdom differs from a browser in two places the lessons meet. It fires no event when a connection breaks in the
   middle of a response, so `/ticker` breaks its stream with a malformed chunk, which every client, a browser
   included, treats as a network error. And its upload events carry no size, so lesson 70 checks that the progress
   listener ran, not the percent. The environment also copies `TransformStream` from Node, which ky needs for its
   download progress.

## On the site

`website/scripts/collect.mjs` turns `examples/README.md` into `/api/http/guide/`, `RUADME.md` into
`/ru/api/http/guide/`, and each `en.md` / `ru.md` into `/api/http/guide/NN-subject-case` (dots become hyphens: a
dot in a URL would look like a file extension). It replaces the `<!-- @variants -->` line with a `code-group` of
the six files, in the order jext, fetch, XMLHttpRequest, axios, ky, ofetch, and builds the Lessons menu from the
groups of the two indexes. `npm run docs:check` fails when a lesson misses a variant, a text, the marker, its test or
its line in `README.md` / `RUADME.md`.

## Adding a lesson

1. Pick the next number in its group and a name by the dot rule: `25.error.forbidden`.
2. Add a route to `server.ts` and, if it serves a file, the file to `__fixtures__`.
3. Write the six variants. Each returns the same value; when a tool needs a non-default option for it (`retry: 0`
   for ky and ofetch, `responseType` for axios), set it in the variant and say why in the text. A tool without the
   feature does it by hand when it can (retries, a stream parser); only when it cannot does its variant return
   `null` with a comment, as described above. A lesson that counts requests sends a new `key` on every run.
   Every variant handles a failure explicitly: an error status becomes `new Error('<status> <statusText>')`, an
   error without a response is thrown as it is. jext throws `error` (its message is already the status line), fetch
   and XMLHttpRequest check the status, axios, ky and ofetch wrap `run()` in `try` and convert `AxiosError`,
   `HTTPError` or `FetchError` in `catch`. No tab may look shorter because its error handling is hidden.
4. Write `en.md` and `ru.md`: what the server answers, the `<!-- @variants -->` line, then "What differs", one point
   per tool, checked against the tool's documentation or source.
5. Add the lesson to `README.md` and `RUADME.md` under its group.
6. Add `tests/Feature/Examples/Examples.<subject>.<case>.test.ts` with the expected value, run
   `npm run tests:feature` and `npm run docs:build`.
