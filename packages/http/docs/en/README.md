# @metapraxis/jext-http architecture

[Русская версия](../ru/README.md)

How `http.send()` turns a `Response` into a value, why it is built this way and how to extend it. Decisions:
[`adr/`](../../adr/en/README.md).

## Chapters

- [Request object](requests.md)
- [Plugins: `http.extend({ use })`](plugins.md)
- [Choosing the format: `.as()`](formats.md)
- [Validating the data: `.schema()`](schema.md)
- [Shared settings: `extend()`](client.md)
- [Timeouts and retries: `.timeout()`, `.retry()`](reliability.md)
- [Transports and progress: `.onUploadProgress()`, `.onDownloadProgress()`](progress.md)
- [Streams: `http.sse()` and `http.ndjson()`](streams.md)
- [Hooks and dedupe: `hooks`, `.dedupe()`](hooks.md)
- [Cache: the `cache` option](cache.md)
- [Auth, queue, pages and mocks: `auth`, `queue`, `.paginate()`, `mock()`](auth-queue-pages.md)
- [Errors](errors.md)
- [Lessons: `examples/`](lessons.md)
- [Tests](tests.md)

## In one paragraph

`http.send(url, init)` calls `fetch` and hands the `Response` to a chain of decoders. Each decoder answers one
question, "is this response mine?", and the first one that says yes decodes it. If nobody does, the result is an
`ArrayBuffer`. The caller never names the format: it comes from the response (Content-Type, Content-Disposition,
status, and the body when Content-Type is missing), unless the caller chooses it with `.as(format)`. A schema
given to `.schema()` checks the decoded data at runtime. `.timeout()` limits each attempt, `.retry()` (retry plugin) repeats a
failed one, and `extend()` makes a client that shares a base URL, headers, a timeout and retries.
`.onUploadProgress()` and `.onDownloadProgress()` report the progress of the bodies. `http.sse()` reads Server-Sent
Events with `for await` and reconnects after a drop. Hooks of a client run around every request, and `.dedupe()`
lets identical requests in flight share one response; the `cache` option keeps GET responses in memory. `send()` never throws: it returns `{ data, error }`
([ADR 0004](../../adr/en/0004-result-instead-of-exceptions.md)).

The core reads JSON and text; the other decoders, `http.sse()`, progress, dedupe, cache, schema and same-origin are
plugins installed with `http.extend({ use: [...] })`, so an app bundles only what it imports
([ADR 0012](../../adr/en/0012-plugins.md), [Plugins](plugins.md)).

## Architecture: a microkernel

The package is a microkernel with a fixed set of extension points. The core knows no plugin by name: `Kit` keeps the
installed ones and gives the core the part it asks for, or fails with `No plugin adds "<feature>"`. Each plugin is one
`Extension` object that fills only the parts it needs (`parsers`, `transport`, `share`, `open`, `feed`, `check`,
`guard`), and its type adds its methods and options to the client. The set of parts belongs to the package:
an application adds its own format with `decoder()`, the other parts are internal. The table of parts:
[Plugins › A microkernel](plugins.md#a-microkernel-with-a-fixed-set-of-extension-points).

## Pattern: Chain of Responsibility

The chain is a [Chain of Responsibility](https://refactoring.guru/design-patterns/chain-of-responsibility) in its
list form: `Root` keeps the decoders in order and asks them one by one, instead of each decoder holding a link to
the next. Why this pattern and what was rejected: [ADR 0001](../../adr/en/0001-parser-chain.md).

- **Handler** is `Decoder<T>`: `parse(data)` decides, `wrap(response)` decodes.
- **Chain** is `Chain<T>`, implemented by `Root`: it builds `Data` once and stops at the first `true`.
- **Facade** is `Http`: `send()` and the method helpers (`get`, `post`…) hide `fetch` and the chain.
- **Factory** is `Bootstrap`: it assembles the core (`EmptyParser`, `JsonParser`, `TextParser`) into a `Kit`.
- **Plugins** are `Extension` objects: `Kit` places their decoders by rank and takes their transport, sharing and
  stream opener ([Plugins](plugins.md)).

It is not a Composite: `Root` does not implement `Decoder`, chains are not nested, and only one decoder handles a
response.

## Classes

```mermaid
classDiagram
    direction LR

    class Http {
        -Kit kit
        -ClientOptions defaults
        -Hooks[] hooks
        -Sharing sharing
        +extend(options) Http
        +send(url, init, options) Promise~Result~
        +get(url, options) HttpRequest
        +post(url, options) BodyRequest
        +sse(url, options) StreamRequest
        +exchange(url, init) Promise~Response~
        +failure(response) Promise~HttpError~
    }

    class Kit {
        -Root chain
        -Picker picker
        -Extension[] extensions
        +with(plugins) Kit
        +decode(response) Promise~unknown~
        +pick(response, format) Promise~unknown~
        +transport(url, options) Transport
        +share() Sharing or null
        +open(kernel, url, options) StreamRequest
        +missing(feature)$ HttpError
    }

    class Extension {
        <<interface>>
        name: string
        parsers: Placed[]
        +transport(url, options) Transport
        +share() Sharing
        +open(kernel, url, options) StreamRequest
    }

    class Kernel {
        <<interface>>
        +exchange(url, init) Promise~Response~
        +failure(response) Promise~HttpError~
    }

    class Subscription {
        -Kernel kernel
        +stream(url, init, settings) AsyncGenerator
    }

    class Sender {
        <<interface>>
        +send(url, init, options) Promise~Result~
    }

    class Streamer {
        <<interface>>
        +stream(url, init, settings) AsyncIterable
    }

    class StreamRequest~T~ {
        <<interface>>
        +method(method) StreamRequest
        +body(body) StreamRequest
        +reconnect(reconnect) StreamRequest
        +json() StreamRequest
    }

    class HttpRequest~T~ {
        <<interface>>
        +headers(headers) HttpRequest
        +query(query) HttpRequest
        +signal(signal) HttpRequest
        +keepalive(enabled) HttpRequest
        +timeout(ms) HttpRequest
        +retry(retry) HttpRequest
        +dedupe(enabled) HttpRequest
        +onDownloadProgress(listener) HttpRequest
        +as(format) HttpRequest
        +schema(schema) HttpRequest
        +then(onFulfilled, onRejected) Promise
    }

    class BodyRequest~T~ {
        <<interface>>
        +body(body) BodyRequest
        +onUploadProgress(listener) BodyRequest
    }

    class FluentRequest~T~ {
        -Sender sender
        -Target target
        -Promise pending
    }

    class HttpError~E~ {
        +status number
        +response Response or null
        +data E or null
        +cause unknown
    }

    class ValidationError~E~ {
        +issues StandardIssue[]
        +value unknown
    }

    class Picker {
        -Decoder empty
        -Record decoders
        +decode(response, format) Promise~unknown~
    }

    class Delivery {
        +send(request, timeout, transport)$ Promise~Response~
    }

    class Retrying {
        +send(request, retry, transport)$ Promise~Response~
    }

    class RetryPolicy {
        +retries(attempt, response) boolean
        +recovers(attempt, error) boolean
        +wait(attempt, response) number
    }

    class Transport {
        <<interface>>
        +send(url, init) Promise~Response~
    }

    class Chain~T~ {
        <<interface>>
        +add(parser) this
        +remove(parser) this
        +decode(response) Promise~T~
    }

    class Hub~T~ {
        <<abstract>>
        -Map parsers
        +add(parser) this
        +remove(parser) this
        +parsers Map
    }

    class Root~T~ {
        +decode(response) Promise~T~
    }

    class Decoder~T~ {
        <<interface>>
        +parse(data) boolean or Promise~boolean~
        +wrap(response) Promise~T~
    }

    class Data {
        <<interface>>
        response: Response
        contentType: string
        disposition: string
    }

    class Bootstrap {
        +init() Http
    }

    Hub <|-- Root
    Chain <|.. Root
    Http o-- Kit
    Kit o-- Root
    Kit o-- Extension : installed plugins
    Kernel <|.. Http
    Streamer <|.. Subscription
    Subscription o-- Kernel
    Sender <|.. Http
    HttpRequest <|-- BodyRequest
    BodyRequest <|.. FluentRequest
    FluentRequest o-- Sender
    Http ..> FluentRequest : creates
    Http ..> HttpError : Result.error
    StreamRequest <|.. EventStream
    EventStream o-- Streamer
    Kit ..> EventStream : open() through the sse plugin
    Kit ..> HookRunner : hook() through the hooks plugin
    Http o-- Inflight : Sharing of the dedupe plugin
    Http o-- Store : Sharing of the cache plugin
    Subscription ..> Reconnection : one per stream
    Error <|-- HttpError
    HttpError <|-- ValidationError
    Http ..> ValidationError : schema issues
    Kit o-- Picker
    Picker o-- "1..*" Decoder
    Bootstrap ..> Kit : builds the core
    Http ..> Delivery : transport, timeout
    Http ..> Kit : retry, the retry plugin
    Kit ..> Retrying
    Retrying ..> Delivery : each attempt
    Retrying ..> RetryPolicy
    Delivery ..> Transport : fetch, or the progress plugin
    Transport <|.. FetchTransport
    Transport <|.. XhrTransport
    Http ..> Http : extend() returns a new one
    Root o-- "1..*" Decoder
    Decoder ..> Data
    Bootstrap ..> Http : returns
    Decoder <|.. JsonParser
    Decoder <|.. CsvParser
    Decoder <|.. SseParser
    Decoder <|.. TextParser
    Decoder <|.. CustomParser
```

Only five of the fourteen decoders are drawn; all of them implement `Decoder` the same way. Three are in the core,
the others come with plugins.

| File | Holds |
| --- | --- |
| `index.ts` | the ready client `http`, `HttpError`, `ValidationError`, the `Result`, `ServerEvent`, `Format`, `Formats`, `StandardSchema`, `InferOutput`, `StreamRequest`, `StreamOptions`, `Reconnect`, `Hooks` and other types |
| `src/Bootstrap.ts` | the core: `EmptyParser`, `JsonParser`, `TextParser` with their ranks, in a `Kit` |
| `src/Root/Kit.ts` | the decoders of the core and of the installed plugins sorted by rank into `Root` and `Picker`; the transport, the sharing and the stream opener of the plugins; the `HttpError` of a missing plugin |
| `plugins/` | one plugin per file (`sse`, `progress`, `dedupe`, `cache`, `xml`, `csv`, `ndjson`, `html`, `form`, `binary`), `all` and `decoder()`, which makes a plugin of a format of the app; each is a subpath export |
| `umd.ts` | the entry of the UMD file: the core and every plugin |
| `src/Http.ts` | `send()`: the client settings, the hooks, the sharings of the dedupe and cache plugins or `Delivery`, then `kit.decode()` or `kit.pick()`, then the schema, wrapped into `Result`; `extend()` with `use`; `sse()` through the kit; `exchange()` and `failure()` for plugins |
| `src/Error/HttpError.ts` | the error of a request that produced no data |
| `src/Error/ValidationError.ts` | the error of data that did not pass the schema |
| `src/Request/FluentRequest.ts` | the request object behind `get`, `post` and the other helpers |
| `src/Request/EventStream.ts` | the stream object behind `sse()` |
| `src/Request/NdjsonStream.ts`, `StreamInit.ts` | the stream object behind `ndjson()`, and the request building both stream objects share |
| `src/Delivery/Feed.ts` | reads the lines of `ndjson()` through the client (ndjson plugin) |
| `src/Request/Encoder.ts`, `QueryString.ts` | how `body()` and `query()` are encoded |
| `src/Root/Hub.ts` | the registry: decoders by class (their constructor, not its name, which a minifier may drop), in insertion order |
| `src/Root/Root.ts` | the chain: asks decoders in order, falls back to `arrayBuffer()` (`null` when it is empty) |
| `src/Root/Picker.ts` | `.as(format)`: decodes with the decoder of the chosen format |
| `src/Request/BaseUrl.ts` | joins the `baseUrl` of a client and a relative URL |
| `src/Delivery/Delivery.ts` | one attempt through a transport with its timeout |
| `src/Delivery/Retrying.ts`, `RetryPolicy.ts` | the retry plugin: repeats failed attempts, and when and how long to wait before a repeat |
| `src/Delivery/HookRunner.ts`, `Inflight.ts`, `Store.ts`, `Reconnection.ts`, `Subscription.ts` | the hooks of a client (hooks plugin), identical requests in flight (dedupe plugin), the stored responses (cache plugin), the reconnect state of a stream, the connections of a stream (sse plugin) |
| `src/Transport/` | `FetchTransport`, `XhrTransport` (for upload progress) and `Meter` (progress numbers) |
| `src/Contract/` | `Chain`, `Decoder`, `Data`, `ServerEvent`, `Result`, `Failure`, `Sender`, `HttpRequest`, `BodyRequest`, `RequestOptions`, `Query`, `Payload`, `Format`, `Formats`, `Decoding`, `StandardSchema`, `SendOptions`, `DeliveryOptions`, `RetryOptions`, `ClientOptions`, `Progress`, `Transport`, `Hooks`, `StreamRequest`, `StreamOptions`, `Streamer`, `Reconnect`, `Client`, `Http`, `Plugin`, `Feature`, `Extension`, `Kernel`, `Sharing` |
| `src/Parsers/` | one decoder per format |
| `tooling/PrivateNames.ts`, `vite.config.ts` | the build: the private member names that are safe to shorten and their short names, handed to esbuild for every chunk ([ADR 0013](../../adr/en/0013-private-names.md)) |

## One request

```mermaid
sequenceDiagram
    participant C as caller
    participant H as Http
    participant F as fetch
    participant R as Root
    participant D as Decoder 1..n

    C->>H: send(url, init)
    H->>F: fetch(url, init)
    F-->>H: Response
    H->>R: decode(response)
    R->>R: contentType, disposition (lower case)
    loop in the order of rank (core and plugins)
        R->>D: parse({ response, contentType, disposition })
        D-->>R: false
    end
    R->>D: parse(...)
    D-->>R: true
    R->>D: wrap(response)
    D-->>R: value
    R-->>H: value
    alt response.ok
        H-->>C: { data: value, error: null }
    else 4xx, 5xx
        H-->>C: { data: null, error: HttpError(status, data: value) }
    end
    Note over R: no decoder accepted → response.arrayBuffer()
    Note over H: fetch rejected or decode threw → { data: null, error: HttpError(cause) }
```

This is the default path. `.as(format)` replaces `Root` with `Picker` for a 2xx response, and `.schema()` (schema plugin) adds a
validation step after decoding: see [Choosing the format](formats.md#choosing-the-format-as) and
[Validating the data](schema.md#validating-the-data-schema). `fetch` is called through `Delivery`, which adds the timeout; the
retry plugin repeats failed attempts through it: see [Timeouts and retries](reliability.md#timeouts-and-retries-timeout-retry).
