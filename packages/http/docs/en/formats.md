# Choosing the format: `.as()`

[Русская версия](../ru/formats.md)

By default the format comes from the response. Servers get Content-Type wrong often enough: JSON sent as
`text/plain`, CSV as `application/octet-stream`, a JSON file that should be saved as a file. `.as(format)` tells
the client what the body is, and the type of `data` follows the format
([ADR 0006](../../adr/en/0006-format-and-schema.md)).

```ts
const api = http.extend({ use: [csv, binary] }); // the core has json and text; plugins add the other formats

const { data: rows } = await api.get('/report').as('csv'); // rows: string[][] | null, whatever Content-Type says
const { data: user } = await api.get<User>('/api/users/1').as('json'); // user: User, even if sent as text/plain
const { data: file } = await api.get('/api/users/1').as('blob'); // the raw JSON as a Blob, for a download
```

`.as()` accepts only the formats of the installed plugins: `http.get(url).as('csv')` does not compile, and a
JavaScript caller gets `HttpError('No plugin adds "csv": …')`. How plugins are installed: [Plugins](plugins.md).

## The files and what each one does

| File | Kind | What it does | Who uses it |
| --- | --- | --- | --- |
| `src/Contract/Format.ts` | interface, type | `Formats<T>`: one key per format, its value is the type of `data`. `Format` is the union of the keys: `'json' \| 'csv' \| …`. | `.as()`, `Picker`, `Decoding` |
| `src/Root/Picker.ts` | class | Holds one decoder per installed format and the empty decoder. `has(format)` says whether a format is installed; `decode(response, format)` returns `null` for a response without a body, otherwise the value of the chosen decoder. | `Kit` |
| `src/Contract/Decoding.ts` | interface | `{ format?, schema? }`, the decoding part of `SendOptions`, the third argument of `send()`. | `FluentRequest`, `Http` |
| `src/Root/Kit.ts` | class | Builds the chain and `Picker` from the same decoder instances: those of the core and of the installed plugins. `pick(response, format)` throws `HttpError` naming the plugin when the format is not installed. | `Http.send()` |

## Classes

```mermaid
classDiagram
    direction LR

    class FluentRequest~T~ {
        +as(format) FluentRequest
        -dispatch() Promise~Result~
    }

    class Http {
        -Kit kit
        +send(url, init, options) Promise~Result~
        -success(response, decoding) Promise~Result~
    }

    class Kit {
        -Root chain
        -Picker picker
        +decode(response) Promise~unknown~
        +pick(response, format) Promise~unknown~
    }

    class Picker {
        -Decoder empty
        -Record decoders
        +decode(response, format) Promise~unknown~
    }

    class Decoding {
        <<interface>>
        format: Format
        schema: StandardSchema
    }

    class Formats~T~ {
        <<interface>>
        json: T
        csv: string[][]
        blob: Blob
    }

    FluentRequest ..> Decoding : passes to send()
    Http ..> Decoding
    Http o-- Kit
    Kit o-- Picker
    Picker o-- "0..12" Decoder
    Decoding ..> Formats : format is a key of
    Bootstrap ..> Kit : builds
```

Only three of the eleven keys of `Formats` are drawn; the full list is in the table below.

## Each format, its decoder and its type

| `.as(…)` | Decoder | Type of `data` |
| --- | --- | --- |
| `'json'` | `JsonParser` | `T` of the request |
| `'ndjson'` | `NdjsonParser` | `T` of the request (an array: write `get<Event[]>`) |
| `'xml'` | `XmlParser` | `T` of the request |
| `'html'` | `DomParser` | `Document` |
| `'text'` | `TextParser` | `string` |
| `'csv'` | `CsvParser` | `string[][]` (split by tabs only when Content-Type is `text/tab-separated-values`, otherwise by commas) |
| `'formData'` | `FormDataParser` | `FormData` |
| `'urlencoded'` | `UrlEncodedParser` | `URLSearchParams` |
| `'blob'` | `MediaParser` | `Blob` |
| `'arrayBuffer'` | `BinaryParser` | `ArrayBuffer` |
| `'sse'` | `SseParser` | `AsyncIterable<ServerEvent>` |
| `'response'` | none: `Kit.pick()` returns the response, in the core | `Response`, its body not read |

`json`, `ndjson` and `xml` keep `T`, because only the caller knows what is inside. The others always decode to
the same type, so `T` is replaced. That is what the return type `Chained<Formats<T>[K], E, F, B>` says: take the
`Formats` map for this `T` and read the key `K`, which must be one of the installed features `F`.

```ts
http.get<User>(url).as('json'); // HttpRequest<User>
api.get<User>(url).as('csv'); // HttpRequest<string[][]>: User is gone
http.get<User>(url).as('yaml'); // does not compile: 'yaml' is not a Format
```

## How `Picker` decides

```mermaid
flowchart TD
    S["Http.send(url, init, { format })"] --> F[fetch]
    F --> OK{response.ok?}
    OK -->|no| ER["Root.decode(response)<br/>error body by Content-Type,<br/>or Kit.pick() with errorAs"]
    OK -->|yes| HF{format given?}
    HF -->|no| RD["Root.decode(response)"]
    HF -->|yes| HP{"Kit: is the format installed?"}
    HP -->|no| TE["HttpError: No plugin adds the format"]
    HP -->|yes| E{"EmptyParser.parse()<br/>204, 205, 304, no body?"}
    E -->|yes| N["null"]
    E -->|no| D["decoders[format].wrap(response)"]
```

1. `Picker.decode()` builds `Data` exactly as `Root` does (lower-case Content-Type and Content-Disposition).
2. It asks the empty decoder first. A 204 has no body to decode, so `.as('json')` gives `{ data: null, error:
   null }`, the same as without `.as()`.
3. Otherwise it calls `wrap()` of the chosen decoder directly. `parse()` of that decoder is not called: the
   caller has already answered "is this response mine?".
4. A body that is not in that format makes `wrap()` reject (`SyntaxError` for HTML given to `json`). `Http`
   catches it like any decoding error: `{ data: null, error: HttpError('The response body could not be
   decoded', cause) }`.

## Step by step

The server answers `200`, `Content-Type: text/plain`, body `{"id":1,"name":"Alice"}`.

| Call | What happens | `data` |
| --- | --- | --- |
| `await http.get<User>(url)` | `Root` asks the chain, `TextParser` accepts `text/plain` | `'{"id":1,"name":"Alice"}'` (a string, not a `User`) |
| `await http.get<User>(url).as('json')` | `FluentRequest` sends `{ format: 'json' }`, `Http` calls `Picker`, `JsonParser.wrap()` | `{ id: 1, name: 'Alice' }` |
| `await http.get<User>(url).as('text')` | `TextParser.wrap()` | `'{"id":1,"name":"Alice"}'`, typed `string` |
| `await api.get<User>(url).as('blob')` | `MediaParser.wrap()` | `Blob` of 23 bytes, `type: 'text/plain'` |

The same request object can be reused for several formats, because `.as()` returns a new object:

```ts
const report = api.get('/api/report').query({ year: 2026 });

const { data: rows } = await report.as('csv'); // string[][]
const { data: raw } = await report.as('text'); // string: a second request
```

## What `.as()` does not change

- **Error responses.** A 4xx or 5xx body is decoded by `Root`, by Content-Type, as before: an API often answers
  errors in JSON even when the data is CSV. `error.data` keeps its own type `E`. Its format is set by
  [`errorAs`](#the-format-of-an-error-body-erroras).
- **Requests.** `.as()` does not add an `Accept` header. Add it with `.headers({ Accept: 'text/csv' })` when the
  server needs it.
- **The chain.** `Root` and its order stay the same for every request without `.as()`.

## The format of an error body: `errorAs`

A server that sends its JSON errors as `text/plain` gives a string in `error.data`. `errorAs` names the format of the
error body, on the client or on one request ([ADR 0034](../../adr/en/0034-error-body-format.md)):

```ts
const api = http.extend({ baseUrl: 'https://api.example.com', errorAs: 'json' });

const { error } = await api.get<User, Problem>('/users/1'); // error.data: Problem | null
const { error: raw } = await api.get<User>('/users/1').errorAs('text'); // the request wins: string | null
```

The server answers `404`, `Content-Type: text/plain`, body `{"message":"Not found"}`:

| Call | `error.data` |
| --- | --- |
| `http.get(url)` | `'{"message":"Not found"}'` |
| `http.get(url).errorAs('json')` | `{ message: 'Not found' }` |
| `http.get(url).as('json')` | `'{"message":"Not found"}'`: `.as()` is for a 2xx body |

A body the format cannot read, such as the HTML page of a proxy given to `json`, gives `error.data: null`; `status` and
`response` stay. `http.sse()` and `http.ndjson()` use the `errorAs` of the client for a refused stream.

## A format without its plugin

`Picker` holds only the formats of the core (`json`, `text`) and of the installed plugins. The types stop `.as()`
with any other format; a JavaScript caller gets `{ data: null, error: HttpError('No plugin adds "csv": install it
with http.extend({ use: [plugin] })') }` and no decoder is called. Without `.as()` the chain decides as before, and
a body whose decoder is not installed falls to `TextParser` (`text/*`, XML, NDJSON, urlencoded) or to the
`ArrayBuffer` fallback (images, PDF, octet-stream).

## A charset other than UTF-8

The core reads every text body as UTF-8, whatever `charset` its `Content-Type` names (HTTP-FMT-11): `Response.text()`
and `JsonParser` decode UTF-8 only, and the decoders of the plugins read the body the same way. A legacy server that
answers `text/plain; charset=windows-1251` gives `'\uFFFD'` for each Cyrillic letter.

The charset plugin ([ADR 0033](../../adr/en/0033-charset-plugin.md)) fills the `recode` part. `Kit.decode()` and
`Kit.pick()` hand the response to it before `Root` or `Picker` see it; without the plugin nothing is awaited:

```mermaid
sequenceDiagram
    participant Http
    participant Kit
    participant charset as charset.recode
    participant Root
    Http->>Kit: decode(response)
    Kit->>charset: recode(response)
    charset-->>Kit: new Response(text in UTF-8)
    Kit->>Root: decode(recoded, lastUntyped)
    Root-->>Http: data
```

1. `text/plain; charset=windows-1251` with the bytes `CF F0 E8 E2 E5 F2` reaches `recode()`.
2. `TextDecoder('windows-1251')` reads them as `'Привет'`.
3. `recode()` returns `new Response('Привет')` with the status, the headers, `charset=utf-8` and no `Content-Length`.
4. `Root` decodes it as before: `TextParser` gives `'Привет'`; JSON, XML, CSV and `decoder()` work the same way.

A response without a charset or with UTF-8, without a body (204, HEAD), an attachment and `.as('blob')` or
`.as('arrayBuffer')` are passed on as they came: a file keeps its bytes. A charset that `TextDecoder` does not know
throws a `RangeError`: `{ data: null, error: HttpError('The response body could not be decoded') }` with it as `cause`.
`http.sse()` and `http.ndjson()` read their streams as UTF-8: the SSE standard allows nothing else.

## Where it is tested

| What | Tests |
| --- | --- |
| `Picker` | `tests/Unit/Root/Picker/`: the chosen decoder wins over Content-Type, an empty body gives `null` without calling it, its error is passed on |
| `Http.send` with a format | `tests/Unit/Http/Http.send.format.*`: decoded, undecodable, a format without its plugin, the error body is still detected; `tests/Unit/Root/Kit/Kit.pick.missing`, `tests/Feature/Http/Http.core.as` |
| `errorAs` | `tests/Unit/Http/Http.send.error-as.*`: on the request, on the client, the request over the client, a 2xx body, undecodable, empty; `tests/Unit/Request/FluentRequest/FluentRequest.errorAs.*`; `tests/Feature/Http/Http.error-as.client`, `Http.ndjson.stream.error-as` |
| `FluentRequest.as` | `tests/Unit/Request/FluentRequest/FluentRequest.as.*`: what reaches `send()`, the original is unchanged, the last call wins, options = chain, the types (`@ts-expect-error`) |
| `http` against a local server | `tests/Feature/Http/Http.as.*`: json, csv, text, blob, arrayBuffer, 204, HTML given to `json` |
| over the wire | `tests/Integration/Http/Http.get.as.json` |
| a charset other than UTF-8 | `tests/Unit/Root/Kit/Kit.decode.recode*`, `Kit.pick.recode*`; `tests/Feature/Http/Http.charset.*`: text, JSON, XML, `.as('text')`, the error body, without the plugin, `.as('arrayBuffer')`, an attachment, an unknown charset, UTF-8 |

## The order of the chain

The first match wins, so the order is behaviour. Reasons for each position: [ADR 0002](../../adr/en/0002-built-in-parsers.md).

```mermaid
flowchart TD
    R([Response]) --> E["EmptyParser · 0"]
    E -->|no| J["JsonParser · 10"]
    J -->|no| X["XmlParser · 20 · xml"]
    X -->|no| U["UrlEncodedParser · 30 · form"]
    U -->|no| M["FormDataParser · 40 · form"]
    M -->|no| H["DomParser · 50 · html"]
    H -->|no| B["BinaryParser · 60 · binary"]
    B -->|no| A["BlobParser · 70 · binary"]
    A -->|no| N["NdjsonParser · 80 · ndjson"]
    N -->|no| C["CsvParser · 90 · csv"]
    C -->|no| S["SseParser · 100 · sse"]
    S -->|no| MD["MediaParser · 110 · binary"]
    MD -->|no| CU["CustomParser · 115 · decoder()"]
    CU -->|no| T["TextParser · 120"]
    T -->|no| F([ArrayBuffer])
```

Each decoder that says yes ends the chain and returns its value (table below); the arrows show only the "no" path.
Each box shows the rank and the plugin that adds the decoder: `Kit` sorts by rank, so the order is the same
whatever plugins are installed and in what order. Without a plugin its boxes are simply not there.

| # | Decoder · rank · plugin | Accepts | Returns |
| --- | --- | --- | --- |
| 1 | `EmptyParser` · 0 · core | status 204, 205, 304, `Content-Length: 0`, no body (HEAD) | `null` |
| 2 | `JsonParser` · 10 · core | `application/json`, `*+json`, compared by the media type before `;` (`application/jsonl` and `application/jsonlines` are not JSON); a body that parses as JSON when Content-Type is missing: when JSON is the last decoder that may take such a body, `readUntyped()` reads the body itself once (not JSON: those bytes as an `ArrayBuffer`); otherwise a copy is read once and `wrap()` gives that value instead of parsing again ([ADR 0031](../../adr/en/0031-speed-for-core-bytes.md)) | parsed JSON |
| 3 | `XmlParser` · 20 · `xml` | `application/xml`, `text/xml`, `*+xml` (SVG, Atom, SOAP…) | plain object (`fast-xml-parser`, attributes dropped); a malformed document is checked with `XMLValidator` first and throws a `SyntaxError`, so the result is an `HttpError` with the status |
| 4 | `UrlEncodedParser` · 30 · `form` | `application/x-www-form-urlencoded` | `URLSearchParams` |
| 5 | `FormDataParser` · 40 · `form` | `multipart/form-data` | `FormData` |
| 6 | `DomParser` · 50 · `html` | `text/html` | `Document` (needs `DOMParser`: a browser or jsdom) |
| 7 | `BinaryParser` · 60 · `binary` | `application/octet-stream`, `application/binary` | `ArrayBuffer` |
| 8 | `BlobParser` · 70 · `binary` | `Content-Disposition: attachment` with any type not matched above | `Blob` |
| 9 | `NdjsonParser` · 80 · `ndjson` | `application/x-ndjson`, `application/ndjson`, `application/jsonlines`, `application/jsonl` | array, one item per line |
| 10 | `CsvParser` · 90 · `csv` | `text/csv`, `application/csv`, `text/tab-separated-values` | `string[][]` (RFC 4180 quoting) |
| 11 | `SseParser` · 100 · `sse` | `text/event-stream`, by the media type before `;` | `AsyncIterable<ServerEvent>` |
| 12 | `MediaParser` · 110 · `binary` | `image/*`, `audio/*`, `video/*`, `font/*`, `application/pdf` | `Blob` |
| 13 | `CustomParser` · 115 · `decoder()` | what `accepts()` of the application answers `true` to | what `read()` returns |
| 14 | `TextParser` · 120 · core | `text/*`, `application/javascript`, `application/sql`; also XML, NDJSON and urlencoded when their plugin is not installed | `string` |
| — | fallback | anything else | `ArrayBuffer`, `null` for an empty body |

Server-Sent Events are read while they arrive:

```ts
import { http, type ServerEvent } from '@metapraxis/jext-http';

const { data: events, error } = await http.extend({ use: [sse] }).send<AsyncIterable<ServerEvent>>('/api/events');

if (error) {
    throw error;
}

for await (const { event, data, id } of events) {
    console.log(event, data, id);
}
```

`ServerEvent` is `{ event, data, id, retry }`: `event` is `message` when the server sent no `event:` field,
`data` joins every `data:` line with `\n`, `id` is the last id seen in the stream, `retry` is a number or `null`.
To reconnect, POST a body or parse JSON, use `http.sse()`: see [Server events](streams.md#server-events-httpsse).

## Adding a parser

An application adds a format without changing the package, with `decoder()`: see
[Plugins › A format of the application](plugins.md#a-format-of-the-application-decoder). The steps below add a parser
to the package itself.

1. Create `src/Parsers/<Name>Parser.ts` implementing `Decoder<T>`, following an existing parser. Keep `parse()`
   synchronous unless it has to read the body. A decoder that never takes a response with neither Content-Type nor
   Content-Disposition sets `requiresContentType = true` (every decoder of the plugins does): `Kit` skips it when it looks for the last decoder of an untyped body, so JSON before
   it can read that body once with `readUntyped()` instead of trying a copy.
2. Put it into a plugin: `plugins/<name>.ts` with `parsers: [{ decoder, rank, formats }]`, a `Plugin<'<format>'>`
   export with JSDoc and an `@example`, an entry in `plugins/all.ts`, `umd.ts`, `vite.config.ts` and the `exports`
   of `package.json`. Only a format every app needs goes into the core in `Bootstrap`. Choose the rank deliberately:
   below every decoder that would also accept its responses, above `BlobParser` (70) if an attachment should stay a
   file.
3. A format reachable through `.as()` gets a key in `Formats` (`src/Contract/Format.ts`) and in `Feature`.
4. Unit test `parse()` and `wrap()` on a real `Response`, without `fetch`: `tests/Unit/Parsers/<Name>Parser/`.
5. Feature test of the chain: `tests/Feature/Http/Http.<case>.test.ts`, `http.extend({ use: [plugin] })` against a
   local server.
6. Integration test: a fixture in `tests/Integration/__fixtures__/` and `tests/Integration/Http.<case>.test.ts` with
   its own local server.
7. Update the table and diagram above and the table of [Plugins](plugins.md) (both languages), add a changeset, and
   write a package ADR if the parser changes what an existing type returns.
