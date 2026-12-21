# Plugins: `http.extend({ use })`

[Русская версия](../ru/plugins.md)

The core of the package reads JSON and text and has everything a request needs: the request object, `baseUrl`,
headers, timeouts and the result `{ data, error }`. The rest is a plugin: the other formats, retries, hooks,
Server-Sent Events, progress and dedupe. A plugin lives in a subpath export of the same package, so a bundler keeps
only the plugins an app imports ([ADR 0012](../../adr/en/0012-plugins.md), requirements
[HTTP-NFR-01](../../spec/en/quality/HTTP-NFR-01.md) and [HTTP-NFR-02](../../spec/en/quality/HTTP-NFR-02.md)).

```ts
import { http } from '@metapraxis/jext-http';
import { csv } from '@metapraxis/jext-http/csv';
import { sse } from '@metapraxis/jext-http/sse';

const api = http.extend({ baseUrl: '/api', use: [csv, sse] });

const { data: rows } = await api.get<string[][]>('/report.csv'); // string[][]
for await (const { data } of api.sse('/news').reconnect()) feed.prepend(data);
```

`http` itself stays the core: `extend()` never changes a client, it returns a new one
([Shared settings](client.md)).

## A microkernel with a fixed set of extension points

The package is built as a microkernel: a small core and plugins. The core asks `Kit` for a part, and `Kit` gives the
part of the first installed plugin that has it, or `Kit.missing(feature)`. Every plugin is one `Extension`
(`src/Contract/Extension.ts`) that fills only the parts it needs:

| Part | What it does | Who fills it | How the core reaches it |
| --- | --- | --- | --- |
| `parsers` | decoders for the chain and for `.as()` | xml, csv, html, form, binary, ndjson, sse, `decoder()` | `Kit` builds `Root` and `Picker` |
| `transport` | sends a request with progress listeners | progress | `Kit.transport()` |
| `share` | stands between the client and the network | dedupe, cache, queue | `Kit.share()`, a chain |
| `open`, `feed` | open a stream of events or of NDJSON lines | sse, ndjson | `Kit.part('open')`, `Kit.part('feed')` |
| `check` | validates the decoded data | schema | `Kit.part('check')` |
| `guard` | refuses a URL before it is sent | same-origin | `Kit.part('guard')` |
| `retry` | repeats failed attempts, each through the transport with its timeout | retry | `Kit.part('retry')` |
| `hook` | runs the hooks of a client around a request | hooks | `Kit.part('hook')` |
| `authorize` | signs a request with a token and renews it once after a 401 | auth | `Kit.part('authorize', 'auth')` |
| `paginate` | walks the pages of a request | paginate | `Kit.part('paginate', 'paginate')` |
| `fetch` | answers every request instead of the network | `mock()` | `Kit.fetch()` |
| `recode` | turns a text body in another charset into UTF-8 before it is decoded | charset | `Kit.decode()`, `Kit.pick()` |
| `group` | sends a group of requests and ends it like `all`, `allSettled`, `any` or `race` | queue | `Kit.part('group', 'queue')` |

An option (`dedupe: true`, `cache: { ttl }`, `sameOrigin: true`, `retry: 2`, `hooks`, `.schema()`) only turns on a part a
plugin brought; its type is `never` without the plugin. The set of parts is fixed by the package: an application writes
a plugin of its own only for a format, with `decoder()` ([below](#a-format-of-the-application-decoder)); `Extension` is
internal, so a new part is a change of the package and an ADR, not a plugin of an application.

## What each plugin adds

Sizes are what the plugin adds to the core, minified and gzipped, from `tests/Size/Http/Http.all.size.test.ts`
(measured on 2026-12-03). The core is 3.51 KB (3598 bytes, budget 4096), the core with every plugin 10.69 KB (budget 12288, [ADR 0030](../../adr/en/0030-all-budget.md)).

| Plugin | Import | Adds | Decoders · rank | + KB |
| --- | --- | --- | --- | --- |
| `sse` | `@metapraxis/jext-http/sse` | `http.sse()`, `.as('sse')` | `SseParser` · 100 | 1.53 |
| `progress` | `@metapraxis/jext-http/progress` | `.onUploadProgress()`, `.onDownloadProgress()` and the options of the same name | — (a transport) | 1.04 |
| `dedupe` | `@metapraxis/jext-http/dedupe` | `.dedupe()` and `dedupe: true` | — (a sharing) | 0.66 |
| `cache` | `@metapraxis/jext-http/cache` | `.cache()`, `cache: { ttl, stale, limit }` and `clearCache()`: GET responses in memory, [Cache](cache.md) | — (a sharing) | 1.39 |
| `schema` | `@metapraxis/jext-http/schema` | `.schema()` and the `schema` option: the data checked by a Standard Schema, [Validation](schema.md) | — (a check) | 0.29 |
| `sameOrigin` | `@metapraxis/jext-http/same-origin` | the `sameOrigin` option: an absolute URL to another origin than `baseUrl` fails unsent, [Clients](client.md#an-absolute-url-and-the-headers-of-the-client-the-same-origin-plugin) | — (a guard) | 0.18 |
| `retry` | `@metapraxis/jext-http/retry` | `.retry()` and the `retry` option: failed attempts repeated with backoff and `Retry-After`, [Timeouts and retries](reliability.md) | — (a retry) | 0.69 |
| `hooks` | `@metapraxis/jext-http/hooks` | the `hooks` option: `beforeRequest` and `afterResponse` around every request, [Hooks and dedupe](hooks.md) | — (a hook) | 0.25 |
| `auth` | `@metapraxis/jext-http/auth` | the `auth` option: a token on every request, one renewal on a 401, [Auth, queue, pages and mocks](auth-queue-pages.md#auth) | — (an authorize) | 0.33 |
| `queue` | `@metapraxis/jext-http/queue` | the `queue` option: `limit` requests in flight, `rate` starts in a window; `api.all()`, `allSettled()`, `any()`, `race()` for a group, [Auth, queue, pages and mocks](auth-queue-pages.md#queue) | — (a sharing, a group) | 0.81 |
| `paginate` | `@metapraxis/jext-http/paginate` | `.paginate()`: `for await` over the pages, [Auth, queue, pages and mocks](auth-queue-pages.md#paginate) | — (a paginate) | 0.23 |
| `csv` | `@metapraxis/jext-http/csv` | CSV and TSV as `string[][]`, `.as('csv')` | `CsvParser` · 90 | 0.28 |
| `binary` | `@metapraxis/jext-http/binary` | files and media as `Blob`, octet-stream as `ArrayBuffer`, `.as('blob')`, `.as('arrayBuffer')` | `BinaryParser` · 60, `BlobParser` · 70, `MediaParser` · 110 | 0.15 |
| `charset` | `@metapraxis/jext-http/charset` | text in the charset `Content-Type` declares (`windows-1251`, `koi8-r`, `shift_jis`…) instead of UTF-8, for every format and for `error.data`; attachments, `.as('blob')` and `.as('arrayBuffer')` keep their bytes ([ADR 0033](../../adr/en/0033-charset-plugin.md)) | — (a recode) | 0.24 |
| `xml` | `@metapraxis/jext-http/xml` | XML as an object, `.as('xml')` | `XmlParser` · 20 | 0.14 + `fast-xml-parser` |
| `ndjson` | `@metapraxis/jext-http/ndjson` | `http.ndjson()`, a stream of the lines while they arrive; NDJSON and JSON Lines as an array, `.as('ndjson')` | `NdjsonParser` · 80 | 0.83 |
| `form` | `@metapraxis/jext-http/form` | `FormData` and `URLSearchParams` answers, `.as('formData')`, `.as('urlencoded')` | `UrlEncodedParser` · 30, `FormDataParser` · 40 | 0.09 |
| `html` | `@metapraxis/jext-http/html` | `text/html` as a `Document`, `.as('html')` | `DomParser` · 50 | 0.07 |
| `all` | `@metapraxis/jext-http/all` | every plugin above, as an array: `use: all` | — | 7.18 |
| `decoder()` | `@metapraxis/jext-http/decoder` | a format of the application: `decoder({ name, accepts, read })` makes a plugin, `.as(name)` ([below](#a-format-of-the-application-decoder)) | `CustomParser` · 115 | 0.15 |
| `mock()` | `@metapraxis/jext-http/mock` | answers from routes instead of the network: `mock({ 'GET /users/:id': … })` makes a plugin, [Auth, queue, pages and mocks](auth-queue-pages.md#mock); not in `all` | — (a fetch) | 0.48 |

The core keeps `EmptyParser` (rank 0), `JsonParser` (10) and `TextParser` (120). `fast-xml-parser` is an optional
peer dependency: an app that imports the xml plugin installs it. The UMD file (`index.umd.js`, for a `<script>`
tag) contains the core and every plugin, `fast-xml-parser` included, and exposes the plugins as `JextHttp.csv`,
`JextHttp.all` and so on.

## Classes

```mermaid
classDiagram
    direction LR

    class Plugin~F~ {
        <<interface>>
        name: string
        ~features: F
    }

    class Extension {
        <<interface>>
        name: string
        parsers: Placed[]
        +transport(url, options) Transport
        +share() Sharing
        +open(kernel, url, options) StreamRequest
        +check(data, schema, response) Promise~Result~
        +guard(base, url) void
        +retry(request, retry, transport) Promise~Response~
        +hook(hooks, request, send) Promise~Response~
        +authorize(auth, request, send) Promise~Response~
        +paginate(page, options) AsyncIterable~Result~
        +fetch(url, init) Promise~Response~
    }

    class Placed {
        <<interface>>
        decoder: Decoder
        rank: number
        formats: Format[]
    }

    class Kit {
        -Placed[] placed
        -Extension[] extensions
        -Root chain
        -Picker picker
        +with(plugins) Kit
        +decode(response) Promise~unknown~
        +pick(response, format) Promise~unknown~
        +transport(url, options) Transport
        +share() Sharing or null
        +part(key, feature) part
        +check(data, schema, response) Promise~Result~
        +guard(base, url) void
        +retry(request, retry, transport) Promise~Response~
        +hook(hooks, request, send) Promise~Response~
        +fetch(send) Fetch
        +part(key, feature) Extension[key]
        +missing(feature)$ HttpError
    }

    class Http {
        -Kit kit
        -Sharing sharing
        +extend(options) Http
        +sse(url, options) StreamRequest
        +exchange(url, init) Promise~Response~
        +failure(response) Promise~HttpError~
    }

    class Kernel {
        <<interface>>
        +exchange(url, init) Promise~Response~
        +failure(response) Promise~HttpError~
    }

    class Sharing {
        <<interface>>
        +share(request, options, run) Promise~Response~
    }

    Plugin <.. Extension : the same object, typed for users
    Extension o-- Placed
    Kit o-- Extension
    Kit o-- Root
    Kit o-- Picker
    Http o-- Kit
    Kernel <|.. Http
    Sharing <|.. Inflight
    Sharing <|.. Store
    Sharing <|.. Queue
    Extension ..> Transport : progress
    Extension ..> Sharing : dedupe, cache
    Extension ..> EventStream : sse
    Extension ..> Validator : schema
    Extension ..> Retrying : retry
    Extension ..> HookRunner : hooks
    Extension ..> Authorizer : auth
    Extension ..> Pager : paginate
    Extension ..> Mocker : mock
```

| File | What it does |
| --- | --- |
| `src/Contract/Plugin.ts` | `Plugin<F>`, the public type of a plugin. It has only a `name`: the features `F` live in the type (`'~features'` is never set), so the client returned by `extend()` knows what was installed. `Installs<P>` reads them back. |
| `src/Contract/Extension.ts` | `Extension`, what a plugin is inside: its decoders with a rank and their formats, and optionally a transport (progress), a sharing (dedupe, cache: `share(next)` gets the sharing of the plugins installed before) a stream opener (sse), a check of the decoded data (schema: `check(data, schema, response)`) a guard of the URL before it is sent (same-origin: `guard(base, url)`) the repeats of failed attempts (retry: `retry(request, retry, transport)`) the hooks around a request (hooks: `hook(hooks, request, send)`), the token of a request (auth: `authorize(auth, request, send)`), the pages of a request (paginate: `paginate(page, options)`) or a `fetch` that answers instead of the network (`mock()`). Every plugin object is an `Extension` typed as a `Plugin`. |
| `src/Contract/Feature.ts` | `Feature` (a format, `'progress'`, `'dedupe'`, `'cache'`, `'schema'`, `'sameOrigin'`, `'retry'`, `'hooks'`, `'auth'`, `'queue'` or `'paginate'`), `Core` (`'json' \| 'text'`) and `Installed<K, F, T>`, which gives an option its type only when the client has the feature. |
| `src/Contract/Client.ts` | `Client<F>` and `Http<F>`, the public type of a client with the features `F`; `Streaming` adds `sse()` when `F` has `'sse'`. |
| `src/Contract/Kernel.ts`, `Sharing.ts` | What a plugin may ask of the client (send one request through its hooks, build the error of an error status) and what the dedupe and cache plugins give back: a `Sharing` that passes a request on with its own option off, and whose `clear()` (called by `clearCache()`) passes on to `next` too. |
| `src/Root/Kit.ts` | Everything one client can decode and do. Built from the core and the installed plugins; sorts every decoder by rank into `Root` and fills `Picker` with the formats. |
| `plugins/*.ts` | One plugin per file; `all.ts` lists them. |

## Step by step

`http.extend({ use: [csv] })`, then `api.get('/report.csv')`, the server answers `text/csv`:

1. `Http.extend()` merges the options as before and calls `kit.with([csv])`.
2. `Kit.with()` skips the plugins already installed (by `name`); when something is new it returns a new `Kit` with
   the same core and one more extension, otherwise the same kit. The old client keeps its kit.
3. The constructor of `Kit` puts the decoders of the core and of every plugin into one list, sorts it by rank and
   adds them to a new `Root` in that order: `EmptyParser` 0, `JsonParser` 10, `CsvParser` 90, `TextParser` 120. It
   fills `Picker` with `json`, `text` and `csv`.
4. The request goes through `Delivery` as always. `kit.transport()` returns `fetch`, because there is no progress
   listener.
5. `kit.decode()` asks the chain: `EmptyParser` and `JsonParser` say no, `CsvParser` says yes and returns the rows.
6. Without the plugin the same response reaches `TextParser`, which accepts `text/*`: `data` is the CSV as a
   string.

The order of `use` does not matter: ranks decide, so `use: [csv, xml]` and `use: [xml, csv]` build the same chain,
and a plugin given twice, or installed by a parent client, is installed once.

## A feature without its plugin

The types do not offer what is not installed, and JavaScript, which has no types, gets an error that says what to
install instead of `undefined is not a function`:

| Call on a client without the plugin | TypeScript | At runtime |
| --- | --- | --- |
| `http.sse(url)` | `sse` does not exist on the type | throws `HttpError('No plugin adds "sse": install it with http.extend({ use: [plugin] })')` |
| `.as('csv')` | `'csv'` is not assignable | `{ data: null, error: HttpError('No plugin adds "csv": …') }` |
| `.onUploadProgress()`, `.onDownloadProgress()` | the methods do not exist; the options have type `never` | `{ data: null, error: HttpError('No plugin adds "progress": …') }`, nothing is sent |
| `.dedupe()`, `dedupe: true` | the method does not exist; the option has type `never` | `{ data: null, error: HttpError('No plugin adds "dedupe": …') }`, nothing is sent |
| `.cache()`, `cache: { ttl }` | the method does not exist; the option has type `never` | `{ data: null, error: HttpError('No plugin adds "cache": …') }`, nothing is sent |
| `sameOrigin: true` | the option has type `never` | `{ data: null, error: HttpError('No plugin adds "sameOrigin": …') }`, nothing is sent |
| `auth: { token }` | the option has type `never` | `{ data: null, error: HttpError('No plugin adds "auth": …') }`, nothing is sent |
| `queue: { limit }` | the option has type `never` | `{ data: null, error: HttpError('No plugin adds "queue": …') }`, nothing is sent |
| `.paginate()` | the method does not exist | throws `HttpError('No plugin adds "paginate": …')` |
| `api.all()`, `allSettled()`, `any()`, `race()` | the methods do not exist | throws `HttpError('No plugin adds "queue": …')` |
| a response in a format with no decoder | — | decoded by the core: `text/*`, XML, NDJSON and urlencoded as a string, anything else as an `ArrayBuffer` |

`sse()` throws because it returns a stream object, not a result; its errors are thrown from the loop anyway
([Server events](streams.md)). `.paginate()` throws for the same reason: it returns the pages, not a result.

## How the types follow the plugins

```ts
const core = http; // Http<'json' | 'text'>
const api = http.extend({ use: [csv, sse] }); // Http<'json' | 'text' | 'csv' | 'sse'>

api.get(url).as('csv'); // HttpRequest<string[][], unknown, 'json' | 'text' | 'csv' | 'sse'>
core.get(url).as('csv'); // does not compile
```

- `extend<P>(options: ExtendOptions<F | Installs<P[number]>, P>)` infers the tuple of plugins from `use` and returns
  `Http<F | Installs<P[number]>>`: the features of the parent plus those of the plugins.
- A request carries the features too: `HttpRequest<T, E, F>` is `Chained<T, E, F, false>`, an intersection of
  `RequestBase` (always) with `RequestDedupe` when `F` has `'dedupe'`, `RequestCache` when it has `'cache'`, `RequestPaginate` when it has `'paginate'` and `RequestDownload` when it has
  `'progress'`; `BodyRequest` adds `RequestBody` and, with `'progress'`, `RequestUpload`.
- `.as<K extends FormatName<F>>(format: K)` takes only installed formats: the built-in ones and the names of the
  `decoder()` plugins; `FormatData<F, K, T>` is the type of the data for that format.
- `Installed<'progress', F, ProgressListener>` makes `onUploadProgress` of the options `never` without the plugin.

## A format of the application: `decoder()`

An app that reads YAML, TOML, MessagePack or its own `application/vnd.company+text` does not read the body by hand
after `.as('text')`. `decoder()` from `@metapraxis/jext-http/decoder` turns two functions into a plugin: `accepts`
says when a response is in this format, `read` reads it. The plugin goes into the same chain as the built-in
decoders, so it works on every request of the client, in `.as()` and with `.schema()`
([ADR 0016](../../adr/en/0016-custom-decoders.md), requirement [HTTP-FMT-08](../../spec/en/formats/HTTP-FMT-08.md)).

```ts
import { http } from '@metapraxis/jext-http';
import { decoder } from '@metapraxis/jext-http/decoder';
import { schema } from '@metapraxis/jext-http/schema';
import YAML from 'yaml';

const yaml = decoder<'yaml', Config>({
    name: 'yaml',
    accepts: ({ contentType }) => contentType.includes('yaml'),
    read: async (response) => YAML.parse(await response.text()),
});

const api = http.extend({ use: [yaml, schema] });

const { data } = await api.get<Config>('/config.yaml'); // by Content-Type: application/yaml
const { data: forced } = await api.get('/config').as('yaml'); // Config, even when it came as text/plain
const { data: checked } = await api.get('/config.yaml').schema(Config); // and checked by a schema
```

| Option | What it is |
| --- | --- |
| `name` | the name of the format and of the plugin, the argument of `.as()` |
| `accepts(data)` | `true` when the response is in this format; `data` has `contentType`, `status`, `headers` and the rest of `Data` |
| `read(response)` | reads the body of a `Response`; what it returns becomes `data` |
| `rank` | the place in the chain, 115 by default: after every built-in decoder (`MediaParser` of the binary plugin is 110), before `TextParser` (120). A smaller rank wins over a built-in decoder, for example a JSON with `BigInt` before `JsonParser` (10) |

```mermaid
sequenceDiagram
    participant R as Root
    participant C as CustomParser
    participant A as accepts()
    participant D as read()
    R->>C: parse(data)
    C->>A: accepts(data)
    A-->>C: true
    C-->>R: true
    R->>C: wrap(response)
    C->>D: read(response)
    D-->>C: Config
    C-->>R: Config
```

- **Types.** `decoder<'yaml', Config>()` returns `Plugin<CustomFormat<'yaml', Config>>`. `CustomFormat` is a feature
  like `'csv'`, so `.as('yaml')` compiles only on a client with this plugin and returns `Config`. Without the type
  arguments `name` is inferred and the data is `unknown`.
- **Errors.** What `accepts` or `read` throws becomes the result `{ data: null, error }` with
  `HttpError('The yaml decoder could not decode the response body')`, its `status`, `response` and the thrown error
  in `cause`: the name says whose decoder failed.
- **Several decoders.** `decoder()` makes a class of its own for each call (`class extends CustomParser`), and the
  chain keeps one decoder per class, so two plugins from `decoder()` never replace each other.
- **Without the plugin** a response in this format is read by the core: `text/*` as a string, anything else as an
  `ArrayBuffer`.

The lesson [Read a format of your application](../../examples/36.format.custom/en.md) shows the same task with fetch, XHR, axios
(`transformResponse`), ky and ofetch (`parseResponse`).

## Adding a plugin

1. Write `plugins/<name>.ts`: a `const extension: Extension` with a `name` equal to the file name, and an export
   `export const <name>: Plugin<'<feature>'> = extension;` with JSDoc and an `@example`. A decoder goes into
   `parsers` with a rank that puts it before every decoder that would accept its responses.
2. A new format gets a key in `Formats` (`src/Contract/Format.ts`); a feature that is not a format goes into
   `Feature`, and the methods and options it adds are typed with `Installed`.
3. Add it to `plugins/all.ts`, `umd.ts`, the entries of `vite.config.ts` and the `exports` of `package.json`.
4. Tests: the plugin's own code in `tests/Unit/`, `http.extend({ use: [plugin] })` against a local server in
   `tests/Feature/Http/`, and the error without the plugin.
5. Update this chapter, `formats.md` when it decodes, `README.md`/`RUADME.md`, the size table here and the
   specification.

## Where it is tested

| What | Tests |
| --- | --- |
| `Kit` | `tests/Unit/Root/Kit/`: decoders by rank, a plugin's decoder placed by rank, a plugin installed twice, the errors of a missing format, transport and stream, `fetch` without listeners, no sharing without dedupe or cache, the sharings chained in the order of `use`, the check of the schema plugin and the error without it, the retry and hook parts and the errors without them |
| the types | `tests/Unit/Http/Http.extend.use.types.test.ts`: `sse()`, `.as('csv')` and the progress methods appear only with their plugin; `use: all` |
| the core without plugins | `tests/Feature/Http/Http.core.*`: other formats as text, the errors of `sse()`, `.as()`, progress, dedupe, cache and schema |
| each plugin | `tests/Feature/Http/` and `tests/Integration/Http/` for its formats and methods, the lessons in `examples/` |
| size | `tests/Size/Http/Http.core.size.test.ts` (the core against ofetch, ky, axios), `Http.all.size.test.ts` (every plugin against ky, axios; the cost of each plugin) |
