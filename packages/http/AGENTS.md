# AGENTS.md — packages/http

Read the root `AGENTS.md` first. This file adds what is specific to `@metapraxis/jext-http`.

## What is inside

`index.ts` exports a ready client `http` (the core: JSON and text), `HttpError`, `ValidationError` and the `Result`, `ServerEvent`, `Format`,
`Formats`, `StandardSchema`, `StandardIssue`, `InferOutput`, `Http`, `Caching`, `ClientOptions`, `Retry`, `RetryOptions`,
`Progress`, `ProgressListener`, `Cache`, `StreamRequest`, `StreamOptions`, `NdjsonRequest`, `NdjsonOptions`, `Feeding`, `Reconnect`, `ReconnectOptions`, `Hooks`,
`Outgoing`, `BeforeRequest`, `AfterResponse`, `ExtraRequestInit`, `HeadersInput`, `Auth`, `Token`, `QueueOptions`, `Rate`, `Grouping`, `Grouped`, `Requests`, `GroupOptions`, `GroupMode`, `GroupItem`, `GroupData`, `GroupResults`, `GroupError`, `Outcome`, `Settled`, `SettledData`, `SettledError`, `Pagination`, `NextPage`, `Page`, `Routes`, `MockRequest`, `MockAnswer`, `MockHandler`, `FetchInit`, `Fetch`, `FormatName`, `FormatData`, `CustomFormat`, `DecoderOptions`, `Data` types and the request types `HttpRequest`, `BodyRequest`,
`RequestOptions`, `BodyRequestOptions`, `SendOptions`, `Query`, `QueryValue`, `Payload`, `Failure`, `Sender`,
`Streamer`, `StreamSettings`, `StandardProps`, `StandardResult`, `StandardTypes`, `Client`, `Streaming`,
`ExtendOptions`, `Plugin`, `Installs`, `Feature`, `Core`, `Installed`, `Chained` and the `Request*` parts of the
request types. `plugins/<name>.ts` are the plugins (`sse`, `progress`, `dedupe`, `cache`, `schema`, `same-origin`, `retry`, `hooks`, `auth`, `queue`, `paginate`, `xml`, `csv`, `ndjson`, `html`,
`form`, `binary`, `charset`, `all`), `mock` (a factory: `mock(routes)` answers from routes instead of the network, `Mocker` in `src/Transport/`, ADR 0027) and `decoder` (a factory: `decoder({ name, accepts, read })` makes a plugin of a
`CustomParser` subclass for a format of the app, ADR 0016), each a subpath export `@metapraxis/jext-http/<name>`, installed with
`http.extend({ use: [...] })`; `umd.ts` is the entry of the UMD file with every plugin (ADR 0012, `docs/en/plugins.md`). `http.send(url, init)`
calls `fetch` and hands the `Response` to `Root`, a Chain of Responsibility over the decoders in `src/Parsers`: the first decoder
whose `parse()` returns `true` decodes the response with `wrap()`, otherwise the result is an `ArrayBuffer`; a body with
neither Content-Type nor Content-Disposition goes to `readUntyped()` of the last decoder that may take it (JSON, ADR 0031).
`Kit` (`src/Root/Kit.ts`) builds `Root` and `Picker` from the decoders of the core (`Bootstrap`) and of the installed
plugins, sorted by rank: the rank is the priority. `http.get/post/put/patch/delete/head(url, options)` return a lazy,
immutable request object (`src/Request/FluentRequest.ts`) that calls `send()` when awaited (ADR 0005). `send()` never throws: it returns `{ data, error }`, with an
`HttpError` for an error status, a missing response or an undecodable body (ADR 0004). `.as(format)` makes
`Http` decode a 2xx response with `Picker` (one decoder per installed format, built by `Kit` from the chain's
instances) instead of the chain; `.schema()` (schema plugin, `Validator`, ADR 0019) validates the decoded data through
Standard Schema (`src/Contract/StandardSchema.ts`, no library imported) and returns `ValidationError` on issues (ADR 0006).
`http.extend()` returns a new `Http` with shared `baseUrl`, `headers`, `timeout` and `retry`, applied in `send()`;
`Delivery` (`src/Delivery/`) sends each attempt through an internal `Transport` (`src/Transport/`) that `Kit` picks: `fetch`, or
the transport of the progress plugin (`XhrTransport` when the request has an upload listener), with a timeout per attempt; the retry
plugin repeats failed attempts through it with `Retrying` and `RetryPolicy` (ADR 0007, ADR 0008, ADR 0024). Progress listeners get `{ loaded, total?, percent? }`.
`http.sse()` (sse plugin) returns an `EventStream` (`src/Request/EventStream.ts`); its `for await` calls
`Subscription.stream()` (`src/Delivery/Subscription.ts`), which opens connections through `Http.exchange()`, reads them with `SseParser` and reconnects with `Reconnection`; errors are thrown
from the loop (ADR 0009). `http.ndjson()` (ndjson plugin) returns an `NdjsonStream` (`src/Request/NdjsonStream.ts`)
that `Feed` (`src/Delivery/Feed.ts`) reads line by line with `NdjsonParser.values()`, without reconnects (ADR 0014);
both stream objects build their request with `StreamInit`. The hooks of a client run in `HookRunner` (hooks plugin, ADR 0025) and identical GET/HEAD requests in flight are
joined by `Inflight` (`src/Delivery/`, dedupe plugin, ADR 0010); `Store` (cache plugin) keeps GET responses in memory
(ADR 0018). The auth plugin signs requests and renews a token once after a 401 (`Authorizer`), the queue plugin holds
back requests (`Queue`, a sharing that wraps `run`) and sends groups (`Group`, `api.all/allSettled/any/race`), the paginate plugin walks pages (`Pager`, `.paginate()`), ADR 0027;
`Http` reaches their parts through `Kit.part()`. `Kit.share()` chains the `Sharing` of each plugin (`share(next)`), and a sharing passes a request on with its
own option off, so `run` of `Http.transmit()` fails an option still on with `Kit.missing()`.

`examples/` holds the lessons: one task with jext, `fetch`, `XMLHttpRequest`, axios, ky and ofetch against the lesson
server `examples/server.ts` (ADR 0011). axios, ky and ofetch are devDependencies for the lessons only.

Read `docs/en/README.md` before changing `src/` (class diagram, request flow, the list of chapters), then the chapter
of what you change: `requests.md`, `plugins.md` (what each plugin adds, `Kit`, the types, adding a plugin), `formats.md` (the order of the chain, the table of decoders and their return
types, the steps for adding a parser), `schema.md`, `client.md`, `reliability.md`, `progress.md`, `streams.md`,
`hooks.md`, `auth-queue-pages.md`, `errors.md`, `lessons.md`, `tests.md`. Decisions: `adr/en/` and `adr/ru/`.
What the package must do: `spec/en/README.md` (requirements `HTTP-<AREA>-NN` with their tests). Performance tests:
`tests/Performance/Http/Http.<method>.<case>.perf.test.ts`, every client gets the same in-memory `fetch` and every
variant returns the same value.

The only runtime dependency is `fast-xml-parser` (XmlParser), an optional peer dependency of the xml plugin since
ADR 0012; the UMD file bundles it.

## Rules

- JSDoc: the public API files are `index.ts`, `plugins/*.ts`, `src/Contract/Client.ts`, `src/Contract/Plugin.ts`,
  `src/Error/*.ts`, `src/Contract/HttpRequest.ts` and `src/Contract/StreamRequest.ts`; their public members need
  `@example` (listed in `eslint.config.cjs`). The methods of the client are described once, on `Client`; `Http`
  uses `/** @inheritDoc */`. The full
  descriptions of the chain methods live on the interfaces `HttpRequest`, `BodyRequest` and `StreamRequest`;
  `FluentRequest` and `EventStream` use `/** @inheritDoc */`, so a change to a chain method is described once, on
  the interface.
- The package is on the documentation site: `README.md` and `RUADME.md` (Russian; keep both in step) are
  `/api/http/`, the JSDoc of `index.ts` is the API reference. A type that a public signature uses must be exported
  from `index.ts`, or `npm run docs:build` fails.
- A new or reordered parser updates the table and diagrams in `docs/{en,ru}/formats.md` and `README.md`; a changed return
  type also needs an ADR in `adr/en/` and `adr/ru/`. A parser that should be reachable through `.as()` also gets a key in
  `Formats` (`src/Contract/Format.ts`) and `formats` in its plugin. A new parser goes into a plugin, not into the core
  (`Bootstrap`), unless every app needs it: the core must stay within 4096 B (HTTP-NFR-01).
- A feature of a plugin is typed by the features of the client: a method goes into an interface added to `Chained` or
  `Http` only when `F` has the feature, an option uses `Installed<'<feature>', F, T>`. Without the plugin the call
  must give `Kit.missing('<feature>')`, never `undefined is not a function`.
- Tests import a plugin as an app does: `@metapraxis/jext-http/<name>` (an alias to `plugins/<name>.ts`), and a
  test of a plugin's feature installs it: `http.extend({ use: [csv] })`.
- The build shortens `private` member names (`tooling/PrivateNames.ts`, ADR 0013). Never reach a private member by a
  string or a computed key (`this['kit']`, `Reflect.get`), and never key anything by `constructor.name`: the built
  classes have no names. `tests/Feature/Dist/` checks the built package; the Size tests measure it too.
- Call `fetch` and `XMLHttpRequest` only inside `src/Transport/` (and `fetch` in `Kit` for a request without
  progress, and in `Http.exchange()` for one connection of `http.sse()`), and never mutate the settings of an `Http`:
  `extend()` returns a new one. The transport is internal: no public option selects it (ADR 0008).
- XHR tests swap `globalThis.XMLHttpRequest` for a fake class declared in the test file and restore it in
  `afterEach`; jsdom's own XHR is used only in integration tests. A file that touches XHR, `DOMParser` or a lesson
  starts with `// @vitest-environment jsdom-with-fetch`; the rest run in plain Node.
- Retry waits are tested with `vi.useFakeTimers()` and `retry: { delay: 0 }`; timeouts with a short real timeout
  and a `fetch` mock that rejects when its signal aborts (fake timers do not drive `AbortSignal.timeout`).
- Stream tests build the body with a `ReadableStream` whose `pull` gives one chunk and then calls
  `controller.error()` to simulate a drop (`error()` in `start` would discard queued chunks); reconnect waits use
  `reconnect({ delay: 0 })`. Dedupe tests delay the `fetch` mock with `setTimeout` so the requests overlap.
- Tests for schemas use inline Standard Schema objects (`{ '~standard': { version: 1, vendor: 'test', validate } }`),
  never a schema library.
- Unit tests call a parser's `parse()` / `wrap()` on a real `Response`, no `fetch`. Feature tests run `http` against
  a local `node:http` server started in the file, without mocks (ADR 0014): `tests/Feature/Http/Http.<case>.test.ts`.
  The server answers what the scenario needs and records what it received (method, headers, body, count) for the
  assertions.
- Lessons: the six variants return one value, the same for every tool; set a non-default option (`retry: 0`,
  `responseType`…) when a tool needs it for that and explain it in `en.md` / `ru.md`. A variant imports only its tool
  (jext: the core and the plugins it needs, installed at the top of the file) and `API` from `../api` and declares
  its own types. Every variant handles a failure explicitly and alike: an error
  status becomes `Error('<status> <statusText>')` (axios, ky and ofetch catch their own error type in `run()`). The test starts `createLessonServer` on port 0, points the
  lessons at it with `useApi(origin)` from `examples/api` (no `vi.mock`) and runs `it.each` over the six variants; form lessons give the XMLHttpRequest and
  axios variants `jsdomBodies`. Steps: `docs/en/lessons.md` › Adding a lesson.
- Integration tests (`Http.<case>.test.ts`) start their own `node:http` server and serve `__fixtures__`. They never
  reach the internet.
