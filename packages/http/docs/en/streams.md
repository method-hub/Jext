# Streams: `http.sse()` and `http.ndjson()`

[Русская версия](../ru/streams.md)

`http.sse(url)` returns a stream of server events (`text/event-stream`) that is read with `for await`. It goes
through `fetch`, not `EventSource`, so it can be a POST with a body and carry any header, which LLM APIs need
([ADR 0009](../../adr/en/0009-server-events.md)). `http.sse()` comes with the `sse` plugin
([Plugins](plugins.md)): without it the method is not in the types, and a JavaScript call throws
`HttpError('No plugin adds "sse": …')`.

```ts
import { sse } from '@metapraxis/jext-http/sse';

const http = base.extend({ use: [sse] });

for await (const event of http.sse('/api/feed').reconnect()) {
    console.log(event.event, event.data, event.id); // data is a string
}

for await (const { data } of http
    .sse('/api/chat')
    .headers({ Authorization: `Bearer ${token}` })
    .body({ prompt }) // a body makes it a POST
    .json<{ delta: string }>()) {
    answer.textContent += data.delta;
}
```

## Why not `EventSource`, and why not `send()`

| | `EventSource` | `http.send()` + `SseParser` | `http.sse()` |
| --- | --- | --- | --- |
| method and body | GET only, no body | any | GET or POST, any body |
| headers (`Authorization`) | no | yes | yes |
| reconnect, `Last-Event-ID` | yes | no | `.reconnect()` |
| `data` as JSON | no | no | `.json<T>()` |
| client `baseUrl`, `headers`, `hooks` | no | yes | yes |

`send()` with an SSE response still works as before and gives `AsyncIterable<ServerEvent>` in `data`; `http.sse()`
adds the reconnects, the JSON and a shorter loop.

## The files and what each one does

| File | Kind | What it does | Who uses it |
| --- | --- | --- | --- |
| `src/Contract/StreamRequest.ts` | interface | The stream as the caller sees it: `method`, `headers`, `query`, `body`, `signal`, `reconnect`, `json`, and `AsyncIterable<ServerEvent<T>>` | `Http.sse()` returns it |
| `src/Contract/StreamOptions.ts` | interface | The options object of `http.sse(url, options)`, named like the chain | `EventStream` |
| `src/Contract/EventCursor.ts` | interface | `EventCursor { id, retry }`: the last event id and `retry:` of a stream, kept across its connections | `SseParser.events()`, `Reconnection` |
| `src/Contract/Reconnect.ts` | interface, type | `ReconnectOptions { retries?, delay? }` and `Reconnect = number \| ReconnectOptions` | `.reconnect()`, `Reconnection` |
| `src/Contract/Streamer.ts` | interface | `stream(url, init, settings)`: whatever opens the stream; `StreamSettings { reconnect?, json? }` | `EventStream` calls it, `Subscription` implements it |
| `src/Contract/ServerEvent.ts` | interface | `ServerEvent<T = string> { event, data: T, id, retry }` | `SseParser`, `Http`, the caller |
| `src/Request/EventStream.ts` | class | The stream object: lazy and immutable; `[Symbol.asyncIterator]()` builds the URL and `RequestInit` with `StreamInit` and asks the `Streamer` | `Http.sse()` |
| `plugins/sse.ts` | plugin | Adds `SseParser` (rank 100) and `open()`: `new EventStream(new Subscription(kernel), url, options)` | `Kit.part('open')` |
| `src/Http.ts` | class | `sse()` asks `Kit.part('open')` for the stream; `exchange()` sends one connection through `baseUrl`, the client headers and the hooks; `failure()` builds the `HttpError` of an error status | the caller, `Subscription` |
| `src/Contract/Kernel.ts` | interface | `exchange()` and `failure()`: what a plugin may ask of the client | `Subscription` |
| `src/Delivery/Subscription.ts` | class | `stream()` opens connections, checks the answer, parses `data`, reconnects | `EventStream` |
| `src/Delivery/Reconnection.ts` | class | The reconnect state of one loop: the last id, the wait, the count of reconnects in a row | `Subscription.stream()` |
| `src/Parsers/SseParser.ts` | class | Splits the body into events (unchanged) | `Subscription.stream()` |

## Classes

```mermaid
classDiagram
    direction LR

    class StreamRequest~T~ {
        <<interface>>
        +method(method) StreamRequest
        +headers(headers) StreamRequest
        +query(query) StreamRequest
        +body(body) StreamRequest
        +signal(signal) StreamRequest
        +reconnect(reconnect) StreamRequest
        +json() StreamRequest
    }

    class EventStream~T~ {
        -Streamer streamer
        -string url
        -StreamOptions options
        +[Symbol.asyncIterator]() AsyncIterator
    }

    class Streamer {
        <<interface>>
        +stream(url, init, settings) AsyncIterable~ServerEvent~
    }

    class Http {
        +sse(url, options) StreamRequest
        +exchange(url, init) Promise~Response~
        +failure(response) Promise~HttpError~
    }

    class Kernel {
        <<interface>>
        +exchange(url, init) Promise~Response~
        +failure(response) Promise~HttpError~
    }

    class Subscription {
        -Kernel kernel
        +stream(url, init, settings) AsyncGenerator~ServerEvent~
        -connection(stream) AsyncGenerator~ServerEvent~
        -open(url, init) Promise~Response~
    }

    class Reconnection {
        +EventCursor cursor
        -number retries
        -number delay
        -number failures
        +seen() void
        +headers(headers) HeadersInit
        +allows() boolean
        +wait(signal) Promise~boolean~
    }

    class EventCursor {
        <<interface>>
        id: string
        retry: number or null
    }

    class ServerEvent~T~ {
        <<interface>>
        event: string
        data: T
        id: string
        retry: number or null
    }

    AsyncIterable <|-- StreamRequest
    StreamRequest <|.. EventStream
    EventStream o-- Streamer
    Streamer <|.. Subscription
    Kernel <|.. Http
    Subscription o-- Kernel
    Http ..> EventStream : sse(), through the sse plugin
    Subscription ..> Reconnection : one per loop
    Subscription ..> SseParser : reads each connection
    SseParser ..> ServerEvent : yields
    Reconnection *-- EventCursor : the last id and retry
    SseParser ..> EventCursor : writes
```

## The life of a stream

```mermaid
sequenceDiagram
    participant C as for await
    participant S as EventStream
    participant H as Subscription
    participant K as Http.exchange: hooks
    participant F as fetch
    participant P as SseParser
    participant R as Reconnection

    C->>S: [Symbol.asyncIterator]()
    S->>S: URL + query, RequestInit (method, headers, Accept, body)
    S->>H: stream(url, init, { reconnect, json })
    H->>R: new Reconnection(reconnect)
    loop while the connection may be opened again
        H->>R: headers(init.headers): Last-Event-ID
        H->>K: beforeRequest (after baseUrl and client headers)
        H->>F: fetch(url, init with its own signal)
        F-->>H: Response
        H->>K: afterResponse
        alt 204
            H-->>C: the loop ends
        else 4xx, 5xx or not text/event-stream
            H-->>C: throws HttpError
        else text/event-stream
            H->>P: events(response.body, reconnection.cursor)
            loop every event
                P-->>H: ServerEvent
                Note over P,R: id when a block ends, retry at once, into the cursor
                H->>R: seen(): count = 0
                H-->>C: the event, data parsed after .json()
            end
        end
        Note over H,R: dropped: if allows(), wait() and a new connection, otherwise throws HttpError
    end
```

## Step by step: what `for await` does

1. `for await` calls `EventStream[Symbol.asyncIterator]()`. It joins the query to the URL and builds `RequestInit`:
   the method (`GET`, or `POST` when there is a body), the headers with `Accept: text/event-stream` unless the
   caller set `Accept`, the body encoded by `Encoder` as for `post()`, the signal. A body that cannot be encoded, or
   a GET with a body, throws `HttpError('The request could not be built')` from the first `next()`.
2. `EventStream` hands the URL, `RequestInit` and `{ reconnect, json }` to `Subscription.stream()` and returns its iterator.
3. `Subscription.stream()` creates one `Reconnection` for the loop and opens the first connection. Each connection gets its
   own `AbortController`, joined with the caller's signal, and `Last-Event-ID` once the server has sent an id.
4. The request goes through the client: `baseUrl`, the client headers, the `beforeRequest` hooks, then `fetch`, then
   the `afterResponse` hooks. `timeout`, `retry` and `dedupe` do not apply to a stream.
5. The answer is checked: 204 ends the loop without events; an error status throws `HttpError` with the error body
   decoded by the chain in `data`; a 2xx whose media type is not exactly `text/event-stream` (parameters such as
   `charset` are allowed, `text/event-streaming` is not) throws `HttpError('The response is not an event stream')`.
6. `SseParser` reads the body while it arrives and writes into `Reconnection.cursor`, which every connection
   shares: the id of a block when the block ends, even a block without `data:` (an empty `id:` clears it), and the
   `retry:` wait as soon as the field arrives, as the WHATWG format says. For each event `Reconnection.seen()` resets
   the count; with `.json()` the data is parsed, and data that is not JSON throws
   `HttpError('The event data could not be decoded')`.
7. The end of the body ends the loop. A drop (the body fails) or a connection that cannot be made goes to the
   reconnect rules below.
8. Whenever the loop ends, normally, by `break`, by an error or by the signal, the connection's `AbortController` is
   aborted, so the connection is closed. `SseParser` and `NdjsonParser` also cancel the body when their loop stops
   early, so an event stream read through `get()` closes its connection on `break` too.

## Reconnecting

| What happens | Without `.reconnect()` | With `.reconnect()` |
| --- | --- | --- |
| the server ends the stream | the loop ends | the loop ends: an LLM answer is done, a reconnect would POST the prompt again |
| 204 No Content | the loop ends | the loop ends (the server asks not to reconnect) |
| the connection drops in the middle | throws `HttpError('The event stream was interrupted')`, status of the response | waits and connects again |
| `fetch` rejects (network, server down) | throws `HttpError('The request got no response')`, status `0` | waits and connects again |
| 4xx, 5xx | throws `HttpError` with the status and the decoded body | the same, no reconnect |
| not `text/event-stream` | throws `HttpError('The response is not an event stream')` | the same, no reconnect |
| data that is not JSON after `.json()` | throws `HttpError('The event data could not be decoded')` | the same, no reconnect |
| a hook throws | throws the `HttpError` of the hook | the same, no reconnect |
| the caller's signal aborts, or `break` | the loop ends, no error | the same, no wait and no reconnect |

| `.reconnect(…)` | Reconnects in a row | Wait |
| --- | --- | --- |
| not called, or `0` | none | — |
| `.reconnect()` | no limit, like `EventSource` | 1000 ms |
| `.reconnect(3)` | 3 | 1000 ms |
| `.reconnect({ retries: 5, delay: 200 })` | 5 | 200 ms |

The count is "in a row": every event received resets it, so a stream that drops once an hour reconnects for
ever, and a server that is down gives up after `retries` failures and throws the last error. The last `retry:`
field from the server replaces the wait. `Last-Event-ID` carries the last id received, even from a block
without `data:`, and the events of the new connection carry it until the server sends another; an empty `id:` clears
it, and then no `Last-Event-ID` is sent. A wait longer than a timer holds (about 24.8 days, from `retry:` too) is not
waited for: the drop throws instead of reconnecting at once. Reconnecting a POST sends the same body again, so a `ReadableStream` body
cannot be reconnected.

## Closing a stream

```ts
const controller = new AbortController();
const stream = http.sse('/api/feed').signal(controller.signal).reconnect();

for await (const event of stream) {
    if (event.event === 'done') {
        break; // closes the connection
    }
}

controller.abort(); // from anywhere: closes the connection and ends the loop without an error
```

`break`, `return` and an error thrown in the loop body call `return()` on the iterator; the `finally` in
`Http.connection()` aborts the connection. An abort through the signal also ends the wait before a reconnect.

## Step by step

`http.sse('/api/chat').body({ prompt: 'Hi' }).json<{ delta: string }>().reconnect(2)` with
`extend({ baseUrl: 'https://api.example.com', hooks: { beforeRequest: [sign] } })`:

| Step | What happens |
| --- | --- |
| 1 | `for await` starts: `EventStream` builds `POST`, `Content-Type: application/json`, `Accept: text/event-stream`, body `{"prompt":"Hi"}` |
| 2 | `Subscription.stream()`: `Reconnection` with 2 reconnects in a row, delay 1000 ms |
| 3 | `prepare()`: `https://api.example.com/api/chat`; `sign` adds `Authorization`; `fetch` |
| 4 | 200 `text/event-stream`: `SseParser` yields `{ data: '{"delta":"Hel"}', id: '1' }`, `Http` parses it into `{ delta: 'Hel' }` |
| 5 | the connection drops: `allows()` is true, `wait()` sleeps 1000 ms |
| 6 | the second connection carries `Last-Event-ID: 1`; `sign` runs again with a fresh token |
| 7 | the server ends the stream: the loop ends |

## NDJSON: `http.ndjson()`

The `ndjson` plugin adds `http.ndjson<T>(url)`: a stream of the values of an NDJSON response (`application/x-ndjson`,
JSON Lines), one per line, given to the loop as soon as the line arrives. A long export, a log tail or the output of
a model is read while the server writes it ([ADR 0014](../../adr/en/0014-ndjson-stream.md)). `.as('ndjson')` and the
automatic detection still read a whole response into an array.

```ts
import { ndjson } from '@metapraxis/jext-http/ndjson';

const api = http.extend({ use: [ndjson] });

for await (const log of api.ndjson<Log>('/api/logs')) {
    table.add(log); // each line, parsed, as soon as it arrives
}

for await (const row of api.ndjson<Row>('/api/export').body({ from: '2026-01-01' }).signal(controller.signal)) {
    rows.push(row); // a body makes it a POST
}
```

| | `http.sse()` | `http.ndjson()` |
| --- | --- | --- |
| what the loop gets | `ServerEvent<T>`: `event`, `data`, `id`, `retry` | `T`: the parsed line |
| `Accept` | `text/event-stream` | `application/x-ndjson` |
| chain | `method`, `headers`, `query`, `body`, `signal`, `reconnect`, `json` | `method`, `headers`, `query`, `body`, `signal` |
| a dropped connection | opened again with `Last-Event-ID` after `.reconnect()` | an `HttpError`: NDJSON has no id to resume from, so a new connection would repeat the lines |
| `Content-Type` of the answer | must be `text/event-stream` | not checked: every line must be JSON |

| File | Kind | What it does | Who uses it |
| --- | --- | --- | --- |
| `src/Contract/StreamRequest.ts` | interface | `NdjsonRequest<T>`: `method`, `headers`, `query`, `body`, `signal`, and `AsyncIterable<T>` | `Http.ndjson()` returns it |
| `src/Contract/StreamOptions.ts` | type | `NdjsonOptions`: the options of `http.ndjson(url, options)`, `StreamOptions` without `reconnect` and `json` | `NdjsonStream` |
| `src/Contract/Client.ts` | interface | `Feeding`: the `ndjson()` method; `Http<F>` has it when `F` has `'ndjson'` | the caller |
| `src/Request/StreamInit.ts` | class | What both stream objects share: merging headers, the URL with the query, the `RequestInit` with the `Accept` of the stream, the failing iterator of a stream that cannot be built | `EventStream`, `NdjsonStream` |
| `src/Request/NdjsonStream.ts` | class | The stream object: lazy and immutable; `[Symbol.asyncIterator]()` builds the URL and `RequestInit` and asks `Feed` | `Http.ndjson()` |
| `src/Delivery/Feed.ts` | class | `read()` sends the request through `Kernel.exchange()`, turns an error status into the client's `HttpError`, yields the values, closes the connection in `finally` | `NdjsonStream` |
| `src/Parsers/NdjsonParser.ts` | class | `values()` splits the body into lines as the chunks arrive and parses each one; `wrap()` still reads the whole body into an array | `Feed`, the chain |
| `plugins/ndjson.ts` | plugin | Adds `NdjsonParser` (rank 80) and `feed()`: `new NdjsonStream(new Feed(kernel), url, options)` | `Kit.part('feed')` |

```mermaid
classDiagram
    direction LR

    class NdjsonRequest~T~ {
        <<interface>>
        +method(method) NdjsonRequest
        +headers(headers) NdjsonRequest
        +query(query) NdjsonRequest
        +body(body) NdjsonRequest
        +signal(signal) NdjsonRequest
    }

    class NdjsonStream~T~ {
        -Feed feed
        -string url
        -NdjsonOptions options
        +[Symbol.asyncIterator]() AsyncIterator
    }

    class StreamInit {
        +headers(current, added)$ Record
        +target(url, options)$ string
        +init(options, accept)$ RequestInit
        +failed(cause)$ AsyncIterator
    }

    class Feed {
        -Kernel kernel
        +read(url, init) AsyncGenerator
    }

    class NdjsonParser~T~ {
        +parse(data) boolean
        +wrap(response) Promise~T[]~
        +values(response) AsyncGenerator
    }

    NdjsonRequest <|.. NdjsonStream
    NdjsonStream ..> StreamInit : builds the request
    EventStream ..> StreamInit : builds the request
    NdjsonStream --> Feed : read()
    Feed --> Kernel : exchange(), failure()
    Feed ..> NdjsonParser : values()
```

### Step by step

`api.ndjson<Row>('/export').body({ from: 1 })` on `http.extend({ baseUrl: 'https://api.example.com', use: [ndjson] })`,
and the server writes `{"id":1}\n{"id"` and then `:2}\n`:

| Step | What happens |
| --- | --- |
| 1 | `Http.ndjson()` asks `Kit.part('feed')`, which calls the `feed()` of the plugin: a new `NdjsonStream`, nothing is sent |
| 2 | `for await` starts: `StreamInit.init()` builds `POST`, `Content-Type: application/json`, `Accept: application/x-ndjson`, body `{"from":1}` |
| 3 | `Feed.read()` joins the signal of the caller with its own and sends the request through `Kernel.exchange()`: `baseUrl`, the client headers and the hooks apply |
| 4 | 200: `NdjsonParser.values()` decodes the first chunk; `{"id":1}` is a whole line and goes to the loop, `{"id"` waits |
| 5 | the second chunk completes the line: `{ id: 2 }` goes to the loop |
| 6 | the body ends: the last line, even without a line break, is parsed, and the loop ends |

A line that is not JSON throws `HttpError('The NDJSON line could not be decoded')` with the status and the response;
the lines before it have reached the loop. An error status throws the `HttpError` the client builds for it, with the
decoded body in `data`. A dropped connection throws `HttpError('The NDJSON stream was interrupted')`. `break` and the
signal close the connection without an error, as for `http.sse()`.

## Where it is tested

| What | Tests |
| --- | --- |
| the stream object | `tests/Unit/Request/EventStream/`: lazy, every loop connects, GET by default with `Accept`, POST, a body makes a POST, GET with a body, a body that cannot be serialized, headers, `Accept` kept, query, signal, reconnect with and without a limit, json, immutable, options = chain |
| reconnect state | `tests/Unit/Delivery/Reconnection/`: off, the limit, no limit, reset by an event, `Last-Event-ID` from the cursor and missing, the default and the given wait, `retry:`, aborted during and before the wait |
| the facade | `tests/Unit/Http/Http.sse.*`: events, json, data that is not JSON, error status, not an event stream, 204, network error, interrupted, reconnect after a drop and after a network error, reconnects run out, no reconnect at the end, `break`, abort, `extend()` with hooks, hooks per connection, a hook that throws, the types |
| the cursor and the end of a loop | `tests/Unit/Parsers/SseParser/SseParser.events.cursor.*` (an id or `retry:` without data, an empty id, the id of the earlier connection), `SseParser.wrap.break`, `NdjsonParser.values.break`, `SseParser.parse.reject.suffix`, `SseParser.accepts.parameters` |
| `http` against a local server | `tests/Feature/Http/Http.sse.stream`, `Http.sse.json`, `Http.sse.reconnect.id-only` and `.id-reset` (`Last-Event-ID` after a block without data and after an empty id), `Http.sse.content-type.suffix`, `Http.sse.chain.break` (a stream read through `get()` closes on `break`) |
| over the wire | `tests/Integration/Http/Http.sse` (small chunks), `Http.sse.post` (body and token), `Http.sse.reconnect` (the server drops, `Last-Event-ID`), `Http.sse.break` (the server sees the close) |
| NDJSON: reading lines | `tests/Unit/Parsers/NdjsonParser/NdjsonParser.values.*`: a line split across chunks, CRLF and a two-byte character, the last line without a break and blank lines, no body, a line that is not JSON |
| NDJSON: the stream object | `tests/Unit/Request/NdjsonStream/`: GET with `Accept: application/x-ndjson` and the query, immutable, GET with a body |
| NDJSON: reading through the client | `tests/Unit/Delivery/Feed/`: the error of the status, no response, aborted by the caller; `tests/Unit/Root/Kit/Kit.part.missing`; `tests/Unit/Http/Http.ndjson.types` (only with the plugin, no `reconnect` and `json`) |
| NDJSON against a local server | `tests/Feature/Http/Http.ndjson.stream.*`: lines while the response arrives, POST with query and headers, error status, a broken line, a dropped connection, `break` closes the connection, abort; `Http.core.ndjson` (without the plugin); the lesson [83.ndjson.stream](../../examples/83.ndjson.stream/en.md) |
