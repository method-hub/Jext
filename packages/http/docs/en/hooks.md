# Hooks and dedupe: `hooks`, `.dedupe()`

[Русская версия](../ru/hooks.md)

A client can run functions around every request, and can let identical requests sent at the same moment share
one response ([ADR 0010](../../adr/en/0010-hooks-and-dedupe.md); the key and the abort after the headers:
[ADR 0020](../../adr/en/0020-isolation-and-cancellation.md)).

```ts
const api = http.extend({
    baseUrl: 'https://api.example.com',
    use: [dedupe, hooks], // import { dedupe } from '@metapraxis/jext-http/dedupe', hooks from '…/hooks'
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

Hooks come with the `hooks` plugin ([ADR 0025](../../adr/en/0025-hooks-plugin.md)) and dedupe with the `dedupe`
plugin ([Plugins](plugins.md)). Without them `hooks` and `.dedupe()` are not in the types, and `hooks: {…}` or
`dedupe: true` from JavaScript gives `HttpError('No plugin adds "hooks": …')` (or `"dedupe"`) before anything is sent.

## The files and what each one does

| File | Kind | What it does | Who uses it |
| --- | --- | --- | --- |
| `src/Contract/Hooks.ts` | interfaces, types | `Outgoing { url, init }`, `BeforeRequest`, `AfterResponse`, `Hooks { beforeRequest?, afterResponse? }` | `ClientOptions`, `HookRunner` |
| `plugins/hooks.ts` | plugin | `hook(hooks, request, send)` calls `HookRunner.run()` | `Kit.part('hook')` |
| `src/Delivery/HookRunner.ts` | class, plugin | `run(hooks, request, send)` runs the `beforeRequest` hooks of every `extend()` (the oldest first), `send` and the `afterResponse` hooks, joining the layers once per client, at its first request; a hook that returns at once is not awaited; a failed hook becomes an `HttpError` | the hooks plugin |
| `plugins/dedupe.ts` | plugin | `share()` gives each client its own `Inflight` | `Kit.share()` |
| `src/Contract/Sharing.ts` | interface | `share(request, options, run)`: runs the request alone or joins an identical one | `Http` |
| `src/Delivery/Inflight.ts` | class | `share()` decides whether a request may be shared and adds `timeout` and `retry` to the key; the requests in flight by key; joins a caller, gives each a `clone()`, aborts when every caller left | `Http`, through `Sharing` |
| `src/Contract/DeliveryOptions.ts` | interface | gets `dedupe?: boolean`, so `ClientOptions`, `SendOptions` and `RequestOptions` have it | `Http.send()` |
| `src/Contract/ClientOptions.ts` | interface | gets `hooks?: Installed<'hooks', F, Hooks>` | `Http.extend()`, which keeps one `Hooks` per `extend()` |
| `src/Request/FluentRequest.ts` | class | `.dedupe(enabled = true)` | the caller |

## Classes

```mermaid
classDiagram
    direction LR

    class Http {
        -ClientOptions defaults
        -Hooks[] hooks
        -Sharing sharing
        +extend(options) Http
        +send(url, init, options) Promise~Result~
        -deliver(url, init, options) Promise~Response~
        -hooked(outgoing, send) Promise~Response~
        -prepare(url, init) Outgoing
        -transmit(request, options) Promise~Response~
    }

    class HookRunner {
        -WeakMap built$
        -BeforeRequest[] before
        -AfterResponse[] after
        +run(hooks, request, send)$ Promise~Response~
        -of(hooks)$ HookRunner
        +request(request) Promise~Outgoing~
        +response(response, request) Promise~Response~
    }

    class Inflight {
        -Map entries
        +key(url, init)$ string
        +clear() void
        +send(key, signal, start) Promise~Response~
        -open(key, start) Entry
        -answer(key, entry, response) void
        -leave(key, entry, waiter) void
        -close(key, entry) void
        -release(entry, settle)$ void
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

    Http o-- Hooks : one per extend()
    Http ..> Kit : hook(), the hooks plugin
    Kit ..> HookRunner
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
    P --> H{"the client has hooks?"}
    H -->|"yes: Kit.part('hook')"| B["HookRunner.run()<br/>beforeRequest hooks"]
    H -->|"no: Http.hook()<br/>skips both hook steps"| S
    B --> S{"a sharing installed?<br/>Inflight.share() with dedupe on:<br/>GET or HEAD, string URL,<br/>no progress"}
    S -->|yes| I["Inflight.send()<br/>join or start"]
    S -->|no| D["Delivery.send() or the retry plugin<br/>transport, timeout, retry"]
    I --> D
    D -->|hooks| R["HookRunner.response()<br/>afterResponse hooks"]
    D -->|no hooks| C
    R --> C["status check, chain or .as(),<br/>.schema()"]
    C --> Res["{ data, error }"]
```

A client without hooks skips them altogether: `Http.hooked()` sees an empty list and hands the request to `transmit()`
at once, so a plain client neither needs the plugin nor pays the awaits of the hook steps (the Performance tests,
[HTTP-NFR-03](../../spec/en/quality/HTTP-NFR-03.md)). With hooks, `Kit.part('hook')` gives the request to the plugin, and
`HookRunner.run()` runs both steps around `transmit()`. It joins the hooks of every `extend()` once per client, at its
first request (`HookRunner.of()`, a `WeakMap` keyed by the list of layers, which a client never changes; a hook added
to a layer later does not run), and awaits only a hook that returns a promise (of any realm): each `await` is one more turn
of the event loop. `Http.exchange()` (a connection of `http.sse()` or
`http.ndjson()`) goes through the same `Http.hooked()`.

## Hooks

| | `beforeRequest` | `afterResponse` |
| --- | --- | --- |
| gets | `Outgoing { url, init }` after `baseUrl` and the client headers | the response and the `Outgoing` that was sent |
| returns | a new `Outgoing`, or nothing to keep it | another `Response`, or nothing to keep it; the body of a replaced response is cancelled, so its connection is freed |
| async | yes | yes |
| runs | once per request (not per retry), once per connection of `http.sse()` | once, with the last response after retries; for each caller of a shared request, on its copy |
| order | the order of the array; the hooks of the parent client first | the same |
| throws | `send()` returns `HttpError('A beforeRequest hook failed')`, status `0`, `cause` = the error; nothing is sent | `send()` returns `HttpError('An afterResponse hook failed')` with the status and the response |

Hooks are set only on a client: `extend({ hooks })`. `extend()` appends, so a client made from `api` runs the hooks
of `api` and then its own. A client reads its hooks once, at its first request: add a hook with `extend()`, not by
pushing it into an array given before. A `Request` object given to `send()` reaches the hooks as `url`, with the `init` given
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
    I->>I: no entry: new AbortController, waiters = {A}
    I->>D: start(entry signal)
    B->>I: send(key, signalB, start)
    I->>I: entry found: waiters = {A, B}
    D-->>I: Response (headers)
    I->>I: the entry is removed
    I-->>A: response.clone()
    I-->>B: response.clone()
    Note over A,B: each decodes its own copy: .as('text'), .schema(User), afterResponse
    I->>I: reads the shared body to its end
    I->>I: release(): stops listening to signalA and signalB
```

1. `Http` hands every request to the sharing when a plugin installed one (dedupe, cache: [Cache](cache.md#the-chain-of-sharings)).
   `Inflight.share()` lets it in only with `dedupe` on (the request's own value, or the client's), method GET or HEAD,
   a string URL and no progress listener; any other request goes on alone, with `dedupe: false`.
2. `Inflight.key()` is the method, the URL, the headers and the settings of `fetch` that change the response:
   `credentials`, `mode`, `cache` and `redirect`. `Headers` lowercases and sorts the names, so the order and the case
   do not matter. The key is taken after the `beforeRequest` hooks, so it sees the final headers. A request with cookies
   (`credentials: 'include'`) and one without them never share a response.
3. With no entry for the key, `open()` creates an `AbortController` and calls `start(signal)`, which is
   `Delivery.send()` with that signal instead of the caller's. With an entry, the caller joins it.
4. When the response arrives, `answer()` removes the entry and gives every caller in `waiters` a `response.clone()`:
   a body can be read only once. Then it reads the shared body itself to its end
   (`body.pipeTo(new WritableStream())`), so the copies do not keep it in memory, and only then `release()` stops
   listening to the signals of the callers. When the request fails, every caller gets the error and is released.
5. A caller may leave until then. `leave()` takes it out of `waiters`; before the headers its wait rejects with the
   reason of its signal. After the headers it already has its copy: `Http.success()` checks its signal after the body
   is decoded (`signal.throwIfAborted()`), so the caller gets an `HttpError` with an `AbortError` in `cause`, as without
   dedupe. When the last caller leaves, before or after the headers, the shared request is aborted, so nobody
   downloads a body nobody reads.
6. The next request goes to the network again: this is not a cache. Keeping responses is the job of the cache plugin:
   [Cache](cache.md). `clear()` forgets the requests in flight, so a request sent after it starts a new one; the cache
   plugin calls it through `api.clearCache()`.

## What is shared and what is not

| Case | Result |
| --- | --- |
| two identical GETs with `.dedupe()` at the same moment | one network request, two results |
| the same GET after the first one has been answered | a new request |
| different headers or query | separate requests |
| different `credentials`, `mode`, `cache` or `redirect` of `fetch` | separate requests |
| POST, PUT, PATCH, DELETE | never shared |
| a request with `onDownloadProgress` or `onUploadProgress` | never shared: its listener needs its own transfer |
| a `Request` object given to `send()` | never shared |
| one caller aborts with its signal | only that caller gets `HttpError` with status `0`; the request goes on for the others |
| one caller aborts after the headers, while the body is coming | only that caller gets `HttpError` with an `AbortError` in `cause`; the others get the body |
| every caller aborts | the shared request is aborted and removed; the next caller starts a new one |
| the only caller aborts after the headers | the download is aborted too |
| the shared request fails | every caller gets the same error |
| callers with different `.timeout()` or `.retry()` | separate requests: each gets the timeout and the retries it asked for |
| `extend({ dedupe: true })` and `.dedupe(false)` | that one request is not shared |
| two clients made by `extend()` | each has its own `Inflight`: no sharing between them |

## Step by step

Two components ask for `/me` with `extend({ dedupe: true, hooks: { beforeRequest: [sign] } })`:

| Step | What happens |
| --- | --- |
| 1 | A: `prepare()`, `sign` adds `Authorization`, `Inflight.share()` lets it in, key `GET https://…/me [["authorization","Bearer t"]]` |
| 2 | A: no entry, `Delivery.send()` starts with the entry's signal |
| 3 | B: the same steps, the same key: B joins, `waiters = {A, B}` |
| 4 | the response arrives: the entry is removed, A and B each get a `clone()`, `Inflight` reads the shared body and releases them |
| 5 | each runs `afterResponse` on its copy, then the chain: two `{ data, error: null }` |

## Where it is tested

| What | Tests |
| --- | --- |
| `HookRunner` | `tests/Unit/Delivery/HookRunner/`: no hooks, order, nothing returned, async, throws, rejects and stops the next hooks, a new response, the arguments, an `afterResponse` that throws, `run`: the hooks of the older client first, the request the hooks return is sent, layers with sync, async and silent hooks, the hooks joined once; a promise of another realm; `Kit.part.plugin`, `Kit.part.missing`, `Feature/Http/Http.hooks.missing` |
| `Inflight` | `tests/Unit/Delivery/Inflight/`: `share` shares a GET with `dedupe` on and runs a GET without it, a POST, a `Request` and a request with a listener alone; the key ignores order and case, differs by method, header, URL, `credentials`, `mode`, `cache` and `redirect`; shared, other keys, one after another, a failed request, one caller aborts, every caller aborts, a new request after that, aborted before, one of two aborts after the headers, the only caller aborts after the headers, the signals released after the body, `clear()` and the next sharing |
| the facade | `tests/Unit/Http/Http.get.dedupe.*`, `Http.post.dedupe`, `Http.extend.dedupe.*`, `Http.send.hooks.*`, `Http.extend.hooks.*`: shared, off, different headers, POST, progress, one caller aborted, the client setting and `.dedupe(false)`, hooks change the request and the response, failed hooks, hooks once with retries, the order of parent and child, the parent unchanged |
| the request object | `FluentRequest.dedupe`, `.off`, `.immutable`, `.options` |
| `http` against a local server | `tests/Feature/Http/Http.dedupe` (`.as('text')` and `.schema()` on one response), `.dedupe.abort.after-headers` (an abort in `afterResponse` while the body comes), `.dedupe.credentials` (with and without cookies: two requests), `Http.hooks.refresh` (401, a new token, the request sent again) |
| over the wire | `tests/Integration/Http/Http.get.dedupe` (three requests, one hit), `Http.get.hooks` (the token reaches the server) |
