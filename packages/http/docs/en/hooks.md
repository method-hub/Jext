# Hooks and dedupe: `hooks`, `.dedupe()`

[Русская версия](../ru/hooks.md)

A client can run functions around every request, and can let identical requests sent at the same moment share
one response ([ADR 0010](../../adr/en/0010-hooks-and-dedupe.md)).

```ts
const api = http.extend({
    baseUrl: 'https://api.example.com',
    use: [dedupe], // the dedupe plugin: import { dedupe } from '@metapraxis/jext-http/dedupe'
    dedupe: true, // identical GET and HEAD requests in flight share one
    hooks: {
        beforeRequest: [
            async ({ url, init }) => {
                const headers = new Headers(init.headers);
                headers.set('Authorization', `Bearer ${await auth.token()}`);
                return { url, init: { ...init, headers } };
            },
        ],
        afterResponse: [(response) => void metrics.count(response.status)], // nothing returned: kept
    },
});

await Promise.all([api.get('/me'), api.get('/me')]); // one request to the network
await api.get('/api/users').dedupe(); // or per request
```

Hooks are in the core; dedupe comes with the `dedupe` plugin ([Plugins](plugins.md)). Without it `.dedupe()` is not
in the types, and `dedupe: true` from JavaScript gives `HttpError('No plugin adds "dedupe": …')` before anything
is sent.

## The files and what each one does

| File | Kind | What it does | Who uses it |
| --- | --- | --- | --- |
| `src/Contract/Hooks.ts` | interfaces, types | `Outgoing { url, init }`, `BeforeRequest`, `AfterResponse`, `Hooks { beforeRequest?, afterResponse? }` | `ClientOptions`, `HookRunner` |
| `src/Delivery/HookRunner.ts` | class | Runs the hooks in order; `concat()` joins the hooks of two clients; `idle()` says there are none, so `Http` skips them; a failed hook becomes an `HttpError` | `Http` |
| `plugins/dedupe.ts` | plugin | `share()` gives each client its own `Inflight` | `Kit.share()` |
| `src/Contract/Sharing.ts` | interface | `share(request, options, run)`: runs the request alone or joins an identical one | `Http` |
| `src/Delivery/Inflight.ts` | class | `share()` decides whether a request may be shared; the requests in flight by key; joins a caller, gives each a `clone()`, aborts when every caller left | `Http`, through `Sharing` |
| `src/Contract/DeliveryOptions.ts` | interface | gets `dedupe?: boolean`, so `ClientOptions`, `SendOptions` and `RequestOptions` have it | `Http.send()` |
| `src/Contract/ClientOptions.ts` | interface | gets `hooks?: Hooks` | `Http.extend()` |
| `src/Request/FluentRequest.ts` | class | `.dedupe(enabled = true)` | the caller |

## Classes

```mermaid
classDiagram
    direction LR

    class Http {
        -ClientOptions defaults
        -HookRunner hooks
        -Sharing sharing
        +extend(options) Http
        +send(url, init, options) Promise~Result~
        -deliver(url, init, options) Promise~Response~
        -hook(outgoing, options) Promise~Response~
        -prepare(url, init) Outgoing
        -transmit(request, options) Promise~Response~
    }

    class HookRunner {
        -BeforeRequest[] before
        -AfterResponse[] after
        +concat(hooks) Hooks
        +idle() boolean
        +request(request) Promise~Outgoing~
        +response(response, request) Promise~Response~
    }

    class Inflight {
        -Map entries
        +key(url, init)$ string
        +send(key, signal, start) Promise~Response~
        -open(key, start) Entry
        -wait(key, entry, signal) Promise~Response~
        -close(key, entry) void
    }

    class Hooks {
        <<interface>>
        beforeRequest: BeforeRequest[]
        afterResponse: AfterResponse[]
    }

    class Outgoing {
        <<interface>>
        url: string or Request
        init: RequestInit
    }

    Http o-- HookRunner
    Http o-- Sharing : Inflight, from the dedupe plugin
    Sharing <|.. Inflight
    HookRunner ..> Hooks
    HookRunner ..> Outgoing
    Http ..> Delivery : every attempt
    Inflight ..> Delivery : start() of the first caller
```

## Where hooks and dedupe sit in `send()`

```mermaid
flowchart LR
    A["send(url, init, options)"] --> P["prepare()<br/>baseUrl, client headers"]
    P --> H{"HookRunner.idle()?"}
    H -->|no| B["HookRunner.request()<br/>beforeRequest hooks"]
    H -->|"yes: Http.deliver()<br/>skips both hook steps"| S
    B --> S{"a sharing installed?<br/>Inflight.share() with dedupe on:<br/>GET or HEAD, string URL,<br/>no progress"}
    S -->|yes| I["Inflight.send()<br/>join or start"]
    S -->|no| D["Delivery.send()<br/>transport, timeout, retry"]
    I --> D
    D -->|hooks| R["HookRunner.response()<br/>afterResponse hooks"]
    D -->|no hooks| C
    R --> C["status check, chain or .as(),<br/>.schema()"]
    C --> Res["{ data, error }"]
```

A client without hooks skips `HookRunner` altogether: `Http.deliver()` asks `HookRunner.idle()` and hands the request
to `transmit()` at once, so the two awaits of the hook steps cost nothing on a plain client (the Performance tests,
[HTTP-NFR-03](../../spec/en/quality/HTTP-NFR-03.md)). With at least one hook, `Http.hook()` runs both steps.

## Hooks

| | `beforeRequest` | `afterResponse` |
| --- | --- | --- |
| gets | `Outgoing { url, init }` after `baseUrl` and the client headers | the response and the `Outgoing` that was sent |
| returns | a new `Outgoing`, or nothing to keep it | another `Response`, or nothing to keep it |
| async | yes | yes |
| runs | once per request (not per retry), once per connection of `http.sse()` | once, with the last response after retries; for each caller of a shared request, on its copy |
| order | the order of the array; the hooks of the parent client first | the same |
| throws | `send()` returns `HttpError('A beforeRequest hook failed')`, status `0`, `cause` = the error; nothing is sent | `send()` returns `HttpError('An afterResponse hook failed')` with the status and the response |

Hooks are set only on a client: `extend({ hooks })`. `extend()` appends, so a client made from `api` runs the hooks
of `api` and then its own. A `Request` object given to `send()` reaches the hooks as `url`, with the `init` given
next to it.

Refreshing an expired token is an `afterResponse` hook that sends the request again:

```ts
const api = http.extend({
    hooks: {
        afterResponse: [
            async (response, { url, init }) => {
                if (response.status !== 401) {
                    return response;
                }

                const headers = new Headers(init.headers);
                headers.set('Authorization', `Bearer ${await auth.refresh()}`);
                return fetch(url, { ...init, headers }); // the new response is decoded as usual
            },
        ],
    },
});
```

## Dedupe: how it works

```mermaid
sequenceDiagram
    participant A as caller A
    participant B as caller B
    participant I as Inflight
    participant D as Delivery

    A->>I: send(key, signalA, start)
    I->>I: no entry: new AbortController, waiting = 1
    I->>D: start(entry signal)
    B->>I: send(key, signalB, start)
    I->>I: entry found: waiting = 2
    D-->>I: Response
    I->>I: the entry is removed
    I-->>A: response.clone()
    I-->>B: response.clone()
    Note over A,B: each decodes its own copy: .as('text'), .schema(User), afterResponse
```

1. `Http` hands every request to the sharing when a plugin installed one (dedupe, cache: [Cache](cache.md#the-chain-of-sharings)).
   `Inflight.share()` lets it in only with `dedupe` on (the request's own value, or the client's), method GET or HEAD,
   a string URL and no progress listener; any other request goes on alone, with `dedupe: false`.
2. `Inflight.key()` is the method, the URL and the headers. `Headers` lowercases and sorts the names, so the order
   and the case do not matter. The key is taken after the `beforeRequest` hooks, so it sees the final headers.
3. With no entry for the key, `open()` creates an `AbortController` and calls `start(signal)`, which is
   `Delivery.send()` with that signal instead of the caller's. With an entry, the caller joins it.
4. Every caller waits for the same promise and gets `response.clone()`: a body can be read only once, and the
   original response is never read.
5. When the response arrives or fails, the entry is removed. The next request goes to the network again: this is
   not a cache. Keeping responses is the job of the cache plugin: [Cache](cache.md).

## What is shared and what is not

| Case | Result |
| --- | --- |
| two identical GETs with `.dedupe()` at the same moment | one network request, two results |
| the same GET after the first one has been answered | a new request |
| different headers or query | separate requests |
| POST, PUT, PATCH, DELETE | never shared |
| a request with `onDownloadProgress` or `onUploadProgress` | never shared: its listener needs its own transfer |
| a `Request` object given to `send()` | never shared |
| one caller aborts with its signal | only that caller gets `HttpError` with status `0`; the request goes on for the others |
| every caller aborts | the shared request is aborted and removed; the next caller starts a new one |
| the shared request fails | every caller gets the same error |
| callers with different `.timeout()` or `.retry()` | the first caller's settings drive the shared request |
| `extend({ dedupe: true })` and `.dedupe(false)` | that one request is not shared |
| two clients made by `extend()` | each has its own `Inflight`: no sharing between them |

## Step by step

Two components ask for `/me` with `extend({ dedupe: true, hooks: { beforeRequest: [sign] } })`:

| Step | What happens |
| --- | --- |
| 1 | A: `prepare()`, `sign` adds `Authorization`, `Inflight.share()` lets it in, key `GET https://…/me [["authorization","Bearer t"]]` |
| 2 | A: no entry, `Delivery.send()` starts with the entry's signal |
| 3 | B: the same steps, the same key: B joins, `waiting = 2` |
| 4 | the response arrives: the entry is removed, A and B each get a `clone()` |
| 5 | each runs `afterResponse` on its copy, then the chain: two `{ data, error: null }` |

## Where it is tested

| What | Tests |
| --- | --- |
| `HookRunner` | `tests/Unit/Delivery/HookRunner/`: no hooks, order, nothing returned, async, throws, rejects and stops the next hooks, a new response, the arguments, an `afterResponse` that throws, `concat`, `idle` with and without hooks |
| `Inflight` | `tests/Unit/Delivery/Inflight/`: `share` shares a GET with `dedupe` on and runs a GET without it, a POST, a `Request` and a request with a listener alone; the key ignores order and case, differs by method, header and URL; shared, other keys, one after another, a failed request, one caller aborts, every caller aborts, a new request after that, aborted before |
| the facade | `tests/Unit/Http/Http.get.dedupe.*`, `Http.post.dedupe`, `Http.extend.dedupe.*`, `Http.send.hooks.*`, `Http.extend.hooks.*`: shared, off, different headers, POST, progress, one caller aborted, the client setting and `.dedupe(false)`, hooks change the request and the response, failed hooks, hooks once with retries, the order of parent and child, the parent unchanged |
| the request object | `FluentRequest.dedupe`, `.off`, `.immutable`, `.options` |
| `http` against a local server | `tests/Feature/Http/Http.dedupe` (`.as('text')` and `.schema()` on one response), `Http.hooks.refresh` (401, a new token, the request sent again) |
| over the wire | `tests/Integration/Http/Http.get.dedupe` (three requests, one hit), `Http.get.hooks` (the token reaches the server) |
