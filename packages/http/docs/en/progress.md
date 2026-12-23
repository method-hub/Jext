# Transports and progress: `.onUploadProgress()`, `.onDownloadProgress()`

[Русская версия](../ru/progress.md)

A large upload or download needs a progress bar. `.onDownloadProgress(listener)` counts the response body while
it arrives. `.onUploadProgress(listener)`, available only on `post`, `put`, `patch` and `delete`, reports the request body
while it is sent ([ADR 0008](../../adr/en/0008-transport-and-progress.md)). Both come with the `progress` plugin
([Plugins](plugins.md)): without it the methods are not in the types, and a listener passed from JavaScript gives
`HttpError('No plugin adds "progress": …')` before anything is sent.

```ts
import { progress } from '@metapraxis/jext-http/progress';

const http = base.extend({ use: [progress] });
const { data, error } = await http
    .post<Upload>('/api/files')
    .body(formData)
    .onUploadProgress(({ percent }) => (bar.value = percent ?? 0))
    .onDownloadProgress(({ loaded }) => (label.textContent = `${loaded} bytes`));

await http.post<Upload>('/api/files', { body: formData, onUploadProgress: render }); // the same request
http.get('/api/report').onUploadProgress(render); // does not compile: a GET has no body to upload
```

## Why two transports

`fetch` cannot report upload progress in Firefox and Safari. A streaming request body works only in Chromium and
only over HTTP/2. `XMLHttpRequest` has `upload.onprogress` in every browser. So the request goes through XHR only
when someone listens to its upload, and through `fetch` otherwise.

| The request has | Transport | Why |
| --- | --- | --- |
| no progress listener | `FetchTransport`: plain `fetch`, the response as it is | nothing changes for ordinary requests |
| only `onDownloadProgress` | `FetchTransport`: the `fetch` of the client (or the global one), the body counted while it is read | `fetch` streams the response, so it can count it |
| `onUploadProgress` (and maybe `onDownloadProgress`) | `XhrTransport` | only XHR reports upload progress everywhere |
| `onUploadProgress`, but no `XMLHttpRequest` (Node) | `FetchTransport`; the upload listener is not called | there is no XHR to ask |
| `onUploadProgress` on a `Request` object given to `send()` | `FetchTransport`; the upload listener is not called | XHR cannot send a `Request` |

## The files and what each one does

| File | Kind | What it does | Who uses it |
| --- | --- | --- | --- |
| `src/Contract/Transport.ts` | interface | `send(url, init): Promise<Response>`: sends one attempt; resolves with any status, rejects only without a response. Internal. | `Delivery`, both transports |
| `src/Transport/FetchTransport.ts` | class | Calls `fetch`. With a download listener it wraps the body into a counting stream. | `Delivery` |
| `src/Transport/XhrTransport.ts` | class | Sends with `XMLHttpRequest`, reports `upload.onprogress` and `onprogress`, wraps the answer into a real `Response`. | `Delivery` |
| `src/Transport/Meter.ts` | class, static | `of(loaded, total)` builds `Progress`, `total(headers)` reads the size from `Content-Length`, `count(body, total, listener)` counts a stream. | both transports |
| `src/Contract/Progress.ts` | interfaces, type | `Progress { loaded, total?, percent? }`, `ProgressListener`, `ProgressOptions { onUploadProgress?, onDownloadProgress? }`. | `FluentRequest`, `SendOptions`, transports |
| `plugins/progress.ts` | plugin | `transport(url, options)` picks the transport by the table above. | `Kit.transport()` |
| `src/Root/Kit.ts` | class | `transport(url, options)`: plain `fetch` without listeners, the transport of the progress plugin with them, `HttpError` when the plugin is not installed. | `Http.send()` |
| `src/Delivery/Delivery.ts` | class, static | `send(request, timeout, transport)` sends one attempt through the transport it is given; the retry plugin (`Retrying`) sends every attempt through it. | `Http.send()`, `Retrying` |

## Classes

```mermaid
classDiagram
    direction LR

    class Delivery {
        +send(request, timeout, transport)$ Promise~Response~
    }

    class Kit {
        +transport(url, options) Transport
    }

    class Transport {
        <<interface>>
        +send(url, init) Promise~Response~
    }

    class FetchTransport {
        -ProgressListener download
        -Fetch fetch
        +send(url, init) Promise~Response~
    }

    class XhrTransport {
        -ProgressListener upload
        -ProgressListener download
        -number sent
        +send(url, init) Promise~Response~
        -open(url, init) XMLHttpRequest
        -finish(body) void
        -bodySize(body)$ number or null
        -response(xhr)$ Response
    }

    class Meter {
        +of(loaded, total)$ Progress
        +total(headers)$ number or null
        +count(body, total, listener)$ ReadableStream
    }

    class Progress {
        <<interface>>
        loaded: number
        total: number
        percent: number
    }

    Kit ..> Transport : direct fetch, or the one of the progress plugin
    Delivery ..> Transport : one per request
    Transport <|.. FetchTransport
    Transport <|.. XhrTransport
    FetchTransport ..> Meter
    XhrTransport ..> Meter
    Meter ..> Progress : builds
```

## `Progress`: what the listener gets

| Field | When it is there | Value |
| --- | --- | --- |
| `loaded` | always | bytes sent or received so far |
| `total` | when the size is known | the size of the whole body in bytes |
| `percent` | when `total` is there | `loaded / total` as a whole number from 0 to 100, rounded down, never above 100; `100` for an empty body |

Where the size comes from:

| Direction | Size known | Size unknown |
| --- | --- | --- |
| download | `Content-Length` of the response | no `Content-Length` (chunked), or `Content-Encoding` other than `identity`: the header then counts compressed bytes, but the stream gives decompressed ones |
| upload | the XHR knows it (`lengthComputable`), or the body is a string, `URLSearchParams`, `Blob` or a buffer | `FormData`, when the XHR does not tell it either |

Without a size the listener is still called: `{ loaded: 4096 }`, then `{ loaded: 8192 }`. A UI can show the bytes
or a spinner, while a listener that is never called would look like a hung request. `ProgressEvent` does the same
with `lengthComputable: false`. That is why the type is `percent?: number`.

```ts
.onDownloadProgress(({ loaded, percent }) => {
    label.textContent = percent === undefined ? `${(loaded / 1e6).toFixed(1)} MB` : `${percent}%`;
});
```

## Download through `fetch`: counting the stream

```mermaid
sequenceDiagram
    participant D as Delivery
    participant T as FetchTransport
    participant F as fetch
    participant M as Meter
    participant C as Root decoder

    D->>T: send(url, init)
    T->>F: fetch(url, init)
    F-->>T: Response (headers, body stream)
    T->>M: total(headers): Content-Length or null
    T->>M: count(body, total, listener)
    M-->>T: counting stream
    T-->>D: new Response(counting stream, status, statusText, headers)
    Note over D,C: retry and status checks as usual
    C->>M: reads the body
    loop every chunk
        M->>M: loaded += chunk.byteLength
        M->>M: listener(of(loaded, total))
        M-->>C: the same chunk
    end
```

1. `FetchTransport` gets the `Response` from `fetch`. Without a download listener it returns it as it is.
2. A response without a body (204, HEAD) reports `{ loaded: 0, total: 0, percent: 100 }` once and is returned as it
   is.
3. Otherwise `Meter.count()` wraps the body into a new `ReadableStream`. On each read it takes a chunk from the
   original stream, adds its size to `loaded`, calls the listener and passes the chunk on unchanged. Cancelling the
   new stream cancels the original one.
4. The transport returns `new Response(counting stream, { status, statusText, headers })`. The decoders read it as
   usual, so the listener is called while the decoder reads, not before. A new `Response` has no `url` and
   `redirected`.

## Upload through `XMLHttpRequest`

```mermaid
sequenceDiagram
    participant D as Delivery
    participant T as XhrTransport
    participant X as XMLHttpRequest
    participant L as upload listener

    D->>T: send(url, init)
    T->>X: open(method, url), headers, responseType arraybuffer
    T->>X: send(body)
    loop while the body is sent
        X-->>T: upload.onprogress(loaded, total)
        T->>L: Meter.of(loaded, total or body size)
    end
    X-->>T: onload
    T->>L: 100% if the body size is known and was not reported
    T->>T: headers from getAllResponseHeaders()
    T-->>D: new Response(Uint8Array of xhr.response, status, statusText, headers)
```

| `RequestInit` | What `XhrTransport` does with it |
| --- | --- |
| `method`, `url` | `xhr.open(method, url)` |
| `headers` | `setRequestHeader` for each, including the Content-Type set by `Encoder` |
| `body` | `xhr.send(body)`: a string, `FormData`, `URLSearchParams`, `Blob` or a buffer. A `ReadableStream` rejects with `TypeError`. |
| `credentials: 'include'` | `xhr.withCredentials = true` |
| `signal` | an abort calls `xhr.abort()`, and the promise rejects with the reason of the signal (`AbortError`, or `TimeoutError` from `.timeout()`) |
| `keepalive` | ignored: XHR has no such option |

| What XHR does | What the transport returns |
| --- | --- |
| `onload` | a real `Response`: status, status text, the headers parsed from `getAllResponseHeaders()`, the body from `xhr.response` (an `ArrayBuffer`); no body for 101, 204, 205, 304 |
| `onerror` | rejects with `TypeError('Network request failed')`, as `fetch` does |
| `onabort` | rejects with the reason of the signal |

The response is a real `Response`, so everything after the transport does not change: retries, the error status,
the chain of decoders, `.as()`, `.schema()`, `{ data, error }`. XHR reads the response whole, so a stream (SSE,
NDJSON) is decoded only after it ends. Some environments (jsdom, small bodies) fire no upload event with the full
size; when the response arrives the upload is over, so the transport then reports 100% itself if it knows the
size of the body.

## With timeouts and retries

`Http` picks one transport per request and sends every attempt through it (with `.retry()`, through the retry plugin),
so `.timeout()` and `.retry()` work with both:

- the timeout signal reaches XHR as `init.signal` and aborts it;
- every attempt reports its progress from zero: a repeated upload starts again at 0%;
- the body of a response that is repeated is cancelled before it is read, so it reports no download progress.

## Step by step

`http.post<Upload>('/api/files').body(file).onUploadProgress(render)` with a 1 000 000-byte `File`, in a browser:

| Step | What happens |
| --- | --- |
| 1 | `FluentRequest` sends `{ onUploadProgress: render }` with the other options to `Http.send()` |
| 2 | `Kit.transport()` asks the progress plugin: there is an upload listener, `XMLHttpRequest` exists, the URL is a string: `XhrTransport` |
| 3 | `xhr.open('POST', '/api/files')`, no Content-Type is set (`Encoder` leaves a `Blob` to the browser), `xhr.send(file)` |
| 4 | the browser fires `upload.onprogress`: `render({ loaded: 65536, total: 1000000, percent: 6 })`, … |
| 5 | the last event: `render({ loaded: 1000000, total: 1000000, percent: 100 })` |
| 6 | `onload`: 100% was already reported, nothing more; the answer becomes a `Response` with status 201 |
| 7 | the chain decodes the JSON answer: `{ data: Upload, error: null }` |

## Where it is tested

| What | Tests |
| --- | --- |
| `Meter` | `tests/Unit/Transport/Meter/`: percent from a known total, unknown total, empty body, more bytes than the total, `Content-Length`, missing or invalid, compressed, counting chunks, lazy, cancel, an error of the source |
| `FetchTransport` | `tests/Unit/Transport/FetchTransport/`: no listener, download with and without `Content-Length`, nothing before the body is read, no body, status and headers kept, `fetch` rejected, the `fetch` of the client (`client-fetch`; `tests/Feature/Http/Http.fetch.progress`) |
| `XhrTransport` | `tests/Unit/Transport/XhrTransport/` with a fake `XMLHttpRequest`: what is opened and sent, credentials, the `Response`, 204, upload with a known total, total from the body and the 100% at the end, unknown total, download, network error, abort, aborted before, a stream body |
| choosing the transport | `tests/Unit/Root/Kit/Kit.transport.*` (`fetch` without listeners, the error without the plugin), `tests/Unit/Delivery/Delivery/Delivery.send.transport.*` with the transport of the plugin: XHR for an upload listener, `fetch` for a download listener, no XHR (Node), a `Request` object; `tests/Unit/Delivery/Retrying/Retrying.send.transport.progress`: retries report each attempt |
| the request object | `FluentRequest.onUploadProgress.*`, `FluentRequest.onDownloadProgress`; `Http.get.upload-progress.forbidden` (the compile-time check); `Http.send.download-progress` |
| `http` against a local server | `tests/Feature/Http/Http.download-progress`, `Http.upload-progress` |
| over the wire | `tests/Integration/Http/Http.get.download-progress`, `Http.get.download-progress.unknown`, `Http.post.upload-progress` (jsdom's XHR to a local server) |
