# @metapraxis/jext-http architecture

[Русская версия](../ru/README.md)

How `http.send()` turns a `Response` into a value, why it is built this way and how to extend it. Decisions:
[`adr/`](../../adr/en/README.md).

## Chapters

- [Request object](requests.md)
- [Choosing the format: `.as()`](formats.md)
- [Validating the data: `.schema()`](schema.md)
- [Shared settings: `extend()`](client.md)
- [Timeouts and retries: `.timeout()`, `.retry()`](reliability.md)
- [Transports and progress: `.onUploadProgress()`, `.onDownloadProgress()`](progress.md)
- [Server events: `http.sse()`](streams.md)
- [Hooks and dedupe: `hooks`, `.dedupe()`](hooks.md)
- [Errors](errors.md)
- [Lessons: `examples/`](lessons.md)
- [Tests](tests.md)

## In one paragraph

`http.send(url, init)` calls `fetch` and hands the `Response` to a chain of decoders. Each decoder answers one
question, "is this response mine?", and the first one that says yes decodes it. If nobody does, the result is an
`ArrayBuffer`. The caller never names the format: it comes from the response (Content-Type, Content-Disposition,
status, and the body when Content-Type is missing), unless the caller chooses it with `.as(format)`. A schema
given to `.schema()` checks the decoded data at runtime. `.timeout()` limits each attempt, `.retry()` repeats a
failed one, and `extend()` makes a client that shares a base URL, headers, a timeout and retries.
`.onUploadProgress()` and `.onDownloadProgress()` report the progress of the bodies. `http.sse()` reads Server-Sent
Events with `for await` and reconnects after a drop. Hooks of a client run around every request, and `.dedupe()`
lets identical requests in flight share one response. `send()` never throws: it returns `{ data, error }`
([ADR 0004](../../adr/en/0004-result-instead-of-exceptions.md)).

## Pattern: Chain of Responsibility

The chain is a [Chain of Responsibility](https://refactoring.guru/design-patterns/chain-of-responsibility) in its
list form: `Root` keeps the decoders in order and asks them one by one, instead of each decoder holding a link to
the next. Why this pattern and what was rejected: [ADR 0001](../../adr/en/0001-parser-chain.md).

- **Handler** is `Decoder<T>`: `parse(data)` decides, `wrap(response)` decodes.
- **Chain** is `Chain<T>`, implemented by `Root`: it builds `Data` once and stops at the first `true`.
- **Facade** is `Http`: `send()` and the method helpers (`get`, `post`…) hide `fetch` and the chain.
- **Factory** is `Bootstrap`: it assembles the chain in priority order.

It is not a Composite: `Root` does not implement `Decoder`, chains are not nested, and only one decoder handles a
response.

## Classes

```mermaid
classDiagram
    direction LR

    class Http {
        -Chain parsers
        -Picker picker
        -ClientOptions defaults
        -HookRunner hooks
        -Inflight inflight
        +extend(options) Http
        +send(url, init, options) Promise~Result~
        +get(url, options) HttpRequest
        +post(url, options) BodyRequest
        +sse(url, options) StreamRequest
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
        +send(url, init, options)$ Promise~Response~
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
    Http o-- Chain
    Sender <|.. Http
    HttpRequest <|-- BodyRequest
    BodyRequest <|.. FluentRequest
    FluentRequest o-- Sender
    Http ..> FluentRequest : creates
    Http ..> HttpError : Result.error
    Streamer <|.. Http
    StreamRequest <|.. EventStream
    EventStream o-- Streamer
    Http ..> EventStream : sse() creates
    Http o-- HookRunner : hooks
    Http o-- Inflight : dedupe
    Http ..> Reconnection : one per stream
    Error <|-- HttpError
    HttpError <|-- ValidationError
    Http ..> ValidationError : schema issues
    Http o-- Picker
    Picker o-- "1..*" Decoder
    Bootstrap ..> Picker : builds
    Http ..> Delivery : transport, timeout, retry
    Delivery ..> RetryPolicy
    Delivery ..> Transport : fetch or XHR
    Transport <|.. FetchTransport
    Transport <|.. XhrTransport
    Http ..> Http : extend() returns a new one
    Root o-- "1..*" Decoder
    Decoder ..> Data
    Bootstrap ..> Root : builds
    Bootstrap ..> Http : returns
    Decoder <|.. JsonParser
    Decoder <|.. CsvParser
    Decoder <|.. SseParser
    Decoder <|.. TextParser
```

Only four of the thirteen decoders are drawn; all of them implement `Decoder` the same way.

| File | Holds |
| --- | --- |
| `index.ts` | the ready client `http`, `HttpError`, `ValidationError`, the `Result`, `ServerEvent`, `Format`, `Formats`, `StandardSchema`, `InferOutput`, `StreamRequest`, `StreamOptions`, `Reconnect`, `Hooks` and other types |
| `src/Bootstrap.ts` | the order of the chain and the decoder of each format |
| `src/Http.ts` | `send()`: the client settings, the hooks, `Inflight` or `Delivery`, then `chain.decode()` or `picker.decode()`, then the schema, wrapped into `Result`; `extend()`; `sse()` and `stream()` |
| `src/Error/HttpError.ts` | the error of a request that produced no data |
| `src/Error/ValidationError.ts` | the error of data that did not pass the schema |
| `src/Request/FluentRequest.ts` | the request object behind `get`, `post` and the other helpers |
| `src/Request/EventStream.ts` | the stream object behind `sse()` |
| `src/Request/Encoder.ts`, `QueryString.ts` | how `body()` and `query()` are encoded |
| `src/Root/Hub.ts` | the registry: decoders by class name, in insertion order |
| `src/Root/Root.ts` | the chain: asks decoders in order, falls back to `arrayBuffer()` (`null` when it is empty) |
| `src/Root/Picker.ts` | `.as(format)`: decodes with the decoder of the chosen format |
| `src/Request/BaseUrl.ts` | joins the `baseUrl` of a client and a relative URL |
| `src/Delivery/Delivery.ts`, `RetryPolicy.ts` | each attempt through a transport with a timeout, and when and how long to wait before a repeat |
| `src/Delivery/HookRunner.ts`, `Inflight.ts`, `Reconnection.ts` | the hooks of a client, identical requests in flight, the reconnect state of a stream |
| `src/Transport/` | `FetchTransport`, `XhrTransport` (for upload progress) and `Meter` (progress numbers) |
| `src/Contract/` | `Chain`, `Decoder`, `Data`, `ServerEvent`, `Result`, `Failure`, `Sender`, `HttpRequest`, `BodyRequest`, `RequestOptions`, `Query`, `Payload`, `Format`, `Formats`, `Decoding`, `StandardSchema`, `SendOptions`, `DeliveryOptions`, `RetryOptions`, `ClientOptions`, `Progress`, `Transport`, `Hooks`, `StreamRequest`, `StreamOptions`, `Streamer`, `Reconnect` |
| `src/Parsers/` | one decoder per format |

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
    loop in Bootstrap order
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

This is the default path. `.as(format)` replaces `Root` with `Picker` for a 2xx response, and `.schema()` adds a
validation step after decoding: see [Choosing the format](formats.md#choosing-the-format-as) and
[Validating the data](schema.md#validating-the-data-schema). `fetch` is called through `Delivery`, which adds the timeout and
the retries: see [Timeouts and retries](reliability.md#timeouts-and-retries-timeout-retry).
