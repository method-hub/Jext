# Server events: `http.sse()`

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
| `src/Contract/Reconnect.ts` | interface, type | `ReconnectOptions { retries?, delay? }` and `Reconnect = number \| ReconnectOptions` | `.reconnect()`, `Reconnection` |
| `src/Contract/Streamer.ts` | interface | `stream(url, init, settings)`: whatever opens the stream; `StreamSettings { reconnect?, json? }` | `EventStream` calls it, `Subscription` implements it |
| `src/Contract/ServerEvent.ts` | interface | `ServerEvent<T = string> { event, data: T, id, retry }` | `SseParser`, `Http`, the caller |
| `src/Request/EventStream.ts` | class | The stream object: lazy and immutable; `[Symbol.asyncIterator]()` builds the URL and `RequestInit` and asks the `Streamer` | `Http.sse()` |
| `plugins/sse.ts` | plugin | Adds `SseParser` (rank 100) and `open()`: `new EventStream(new Subscription(kernel), url, options)` | `Kit.open()` |
| `src/Http.ts` | class | `sse()` asks `Kit.open()` for the stream; `exchange()` sends one connection through `baseUrl`, the client headers and the hooks; `failure()` builds the `HttpError` of an error status | the caller, `Subscription` |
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
        -number retries
        -number delay
        -string id
        -number failures
        +seen(event) void
        +headers(headers) Headers
        +allows() boolean
        +wait(signal) Promise~boolean~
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
            H->>P: wrap(response)
            loop every event
                P-->>H: ServerEvent
                H->>R: seen(event): id, retry, count = 0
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
   decoded by the chain in `data`; a 2xx that is not `text/event-stream` throws
   `HttpError('The response is not an event stream')`.
6. `SseParser` reads the body while it arrives. For each event `Reconnection.seen()` keeps the id and the
   `retry:` wait and resets the count; with `.json()` the data is parsed, and data that is not JSON throws
   `HttpError('The event data could not be decoded')`.
7. The end of the body ends the loop. A drop (the body fails) or a connection that cannot be made goes to the
   reconnect rules below.
8. Whenever the loop ends, normally, by `break`, by an error or by the signal, the connection's `AbortController` is
   aborted, so the connection is closed.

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
field from the server replaces the wait. `Last-Event-ID` carries the last id received, even when the new
connection's events come without an id. Reconnecting a POST sends the same body again, so a `ReadableStream` body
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

## Where it is tested

| What | Tests |
| --- | --- |
| the stream object | `tests/Unit/Request/EventStream/`: lazy, every loop connects, GET by default with `Accept`, POST, a body makes a POST, GET with a body, a body that cannot be serialized, headers, `Accept` kept, query, signal, reconnect with and without a limit, json, immutable, options = chain |
| reconnect state | `tests/Unit/Delivery/Reconnection/`: off, the limit, no limit, reset by an event, `Last-Event-ID` kept and missing, the default and the given wait, `retry:`, aborted during and before the wait |
| the facade | `tests/Unit/Http/Http.sse.*`: events, json, data that is not JSON, error status, not an event stream, 204, network error, interrupted, reconnect after a drop and after a network error, reconnects run out, no reconnect at the end, `break`, abort, `extend()` with hooks, hooks per connection, a hook that throws, the types |
| `http` against a local server | `tests/Feature/Http/Http.sse.stream`, `Http.sse.json` |
| over the wire | `tests/Integration/Http/Http.sse` (small chunks), `Http.sse.post` (body and token), `Http.sse.reconnect` (the server drops, `Last-Event-ID`), `Http.sse.break` (the server sees the close) |
