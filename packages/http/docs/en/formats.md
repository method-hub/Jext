# Choosing the format: `.as()`

[Русская версия](../ru/formats.md)

By default the format comes from the response. Servers get Content-Type wrong often enough: JSON sent as
`text/plain`, CSV as `application/octet-stream`, a JSON file that should be saved as a file. `.as(format)` tells
the client what the body is, and the type of `data` follows the format
([ADR 0006](../../adr/en/0006-format-and-schema.md)).

```ts
const { data: rows } = await http.get('/report').as('csv'); // rows: string[][] | null, whatever Content-Type says
const { data: user } = await http.get<User>('/api/users/1').as('json'); // user: User, even if sent as text/plain
const { data: file } = await http.get('/api/users/1').as('blob'); // the raw JSON as a Blob, for a download
```

## The files and what each one does

| File | Kind | What it does | Who uses it |
| --- | --- | --- | --- |
| `src/Contract/Format.ts` | interface, type | `Formats<T>`: one key per format, its value is the type of `data`. `Format` is the union of the keys: `'json' \| 'csv' \| …`. | `.as()`, `Picker`, `Decoding` |
| `src/Root/Picker.ts` | class | Holds one decoder per format and the empty decoder. `decode(response, format)` returns `null` for a response without a body, otherwise the value of the chosen decoder. | `Http.send()` |
| `src/Contract/Decoding.ts` | interface | `{ format?, schema? }`, the decoding part of `SendOptions`, the third argument of `send()`. | `FluentRequest`, `Http` |
| `src/Bootstrap.ts` | class | Builds `Picker` from the same decoder instances as the chain. | `index.ts` |

## Classes

```mermaid
classDiagram
    direction LR

    class FluentRequest~T~ {
        +as(format) FluentRequest
        -dispatch() Promise~Result~
    }

    class Http {
        -Chain parsers
        -Picker picker
        +send(url, init, options) Promise~Result~
        -success(response, decoding) Promise~Result~
        -pick(response, format) Promise~unknown~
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
    Http o-- Picker
    Picker o-- "12" Decoder
    Decoding ..> Formats : format is a key of
    Bootstrap ..> Picker : builds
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

`json`, `ndjson` and `xml` keep `T`, because only the caller knows what is inside. The others always decode to
the same type, so `T` is replaced. That is what the return type `HttpRequest<Formats<T>[F], E>` says: take the
`Formats` map for this `T` and read the key `F`.

```ts
http.get<User>(url).as('json'); // HttpRequest<User>
http.get<User>(url).as('csv'); // HttpRequest<string[][]>: User is gone
http.get<User>(url).as('yaml'); // does not compile: 'yaml' is not a Format
```

## How `Picker` decides

```mermaid
flowchart TD
    S["Http.send(url, init, { format })"] --> F[fetch]
    F --> OK{response.ok?}
    OK -->|no| ER["Root.decode(response)<br/>error body by Content-Type"]
    OK -->|yes| HF{format given?}
    HF -->|no| RD["Root.decode(response)"]
    HF -->|yes| HP{Http has a Picker?}
    HP -->|no| TE["TypeError → HttpError"]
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
| `await http.get<User>(url).as('blob')` | `MediaParser.wrap()` | `Blob` of 23 bytes, `type: 'text/plain'` |

The same request object can be reused for several formats, because `.as()` returns a new object:

```ts
const report = http.get('/api/report').query({ year: 2026 });

const { data: rows } = await report.as('csv'); // string[][]
const { data: raw } = await report.as('text'); // string: a second request
```

## What `.as()` does not change

- **Error responses.** A 4xx or 5xx body is decoded by `Root`, by Content-Type, as before: an API often answers
  errors in JSON even when the data is CSV. `error.data` keeps its own type `E`.
- **Requests.** `.as()` does not add an `Accept` header. Add it with `.headers({ Accept: 'text/csv' })` when the
  server needs it.
- **The chain.** `Root` and its order stay the same for every request without `.as()`.

## `Http` without a `Picker`

`new Http(chain)` without the second argument still works for requests without `.as()`. A request with `.as()`
on it returns `HttpError` with a `TypeError` in `cause` that says no decoders for formats were given. `Bootstrap`
always passes a `Picker`, so the exported `http` supports every format.

## Where it is tested

| What | Tests |
| --- | --- |
| `Picker` | `tests/Unit/Root/Picker/`: the chosen decoder wins over Content-Type, an empty body gives `null` without calling it, its error is passed on |
| `Http.send` with a format | `tests/Unit/Http/Http.send.format.*`: decoded, undecodable, no `Picker`, the error body is still detected |
| `FluentRequest.as` | `tests/Unit/Request/FluentRequest/FluentRequest.as.*`: what reaches `send()`, the original is unchanged, the last call wins, options = chain, the types (`@ts-expect-error`) |
| `http` against a local server | `tests/Feature/Http/Http.as.*`: json, csv, text, blob, arrayBuffer, 204, HTML given to `json` |
| over the wire | `tests/Integration/Http/Http.get.as.json` |

## The order of the chain

The first match wins, so the order is behaviour. Reasons for each position: [ADR 0002](../../adr/en/0002-built-in-parsers.md).

```mermaid
flowchart TD
    R([Response]) --> E[EmptyParser]
    E -->|no| J[JsonParser]
    J -->|no| X[XmlParser]
    X -->|no| U[UrlEncodedParser]
    U -->|no| M[FormDataParser]
    M -->|no| H[DomParser]
    H -->|no| B[BinaryParser]
    B -->|no| A[BlobParser]
    A -->|no| N[NdjsonParser]
    N -->|no| C[CsvParser]
    C -->|no| S[SseParser]
    S -->|no| MD[MediaParser]
    MD -->|no| T[TextParser]
    T -->|no| F([ArrayBuffer])
```

Each decoder that says yes ends the chain and returns its value (table below); the arrows show only the "no" path.

| # | Decoder | Accepts | Returns |
| --- | --- | --- | --- |
| 1 | `EmptyParser` | status 204, 205, 304, `Content-Length: 0`, no body (HEAD) | `null` |
| 2 | `JsonParser` | `application/json`, `*+json`; a body that parses as JSON when Content-Type is missing | parsed JSON |
| 3 | `XmlParser` | `application/xml`, `text/xml`, `*+xml` (SVG, Atom, SOAP…) | plain object (`fast-xml-parser`, attributes dropped) |
| 4 | `UrlEncodedParser` | `application/x-www-form-urlencoded` | `URLSearchParams` |
| 5 | `FormDataParser` | `multipart/form-data` | `FormData` |
| 6 | `DomParser` | `text/html` | `Document` (needs `DOMParser`: a browser or jsdom) |
| 7 | `BinaryParser` | `application/octet-stream`, `application/binary` | `ArrayBuffer` |
| 8 | `BlobParser` | `Content-Disposition: attachment` with any type not matched above | `Blob` |
| 9 | `NdjsonParser` | `application/x-ndjson`, `application/ndjson`, `application/jsonlines`, `application/jsonl` | array, one item per line |
| 10 | `CsvParser` | `text/csv`, `application/csv`, `text/tab-separated-values` | `string[][]` (RFC 4180 quoting) |
| 11 | `SseParser` | `text/event-stream` | `AsyncIterable<ServerEvent>` |
| 12 | `MediaParser` | `image/*`, `audio/*`, `video/*`, `font/*`, `application/pdf` | `Blob` |
| 13 | `TextParser` | `text/*`, `application/javascript`, `application/sql` | `string` |
| — | fallback | anything else | `ArrayBuffer`, `null` for an empty body |

Server-Sent Events are read while they arrive:

```ts
import { http, type ServerEvent } from '@metapraxis/jext-http';

const { data: events, error } = await http.send<AsyncIterable<ServerEvent>>('/api/events');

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

1. Create `src/Parsers/<Name>Parser.ts` implementing `Decoder<T>`, following an existing parser. Keep `parse()`
   synchronous unless it has to read the body.
2. Register it in `Bootstrap` at a deliberate position: before every decoder that would also accept its responses,
   after `BlobParser` if an attachment should stay a file.
3. Unit test `parse()` and `wrap()` on a real `Response`, without `fetch`: `tests/Unit/Parsers/<Name>Parser.test.ts`.
4. Feature test of the chain: `tests/Feature/Http/Http.<case>.test.ts`, `http` against a local server.
5. Integration test: a fixture in `tests/Integration/__fixtures__/` and `tests/Integration/Http.<case>.test.ts` with
   its own local server.
6. Update the table and diagram above (both languages), the CHANGELOG, and write a package ADR if the parser changes
   what an existing type returns.
