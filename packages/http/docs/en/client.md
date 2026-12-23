# Shared settings: `extend()`

[Русская версия](../ru/client.md)

An API is called with the same base URL and the same token every time. `http.extend(options)` returns a **new**
client whose every request carries these settings, and leaves the client it was called on unchanged
([ADR 0007](../../adr/en/0007-extend-timeout-retry.md)).

```ts
import { retry } from '@metapraxis/jext-http/retry';

const api = http.extend({
    baseUrl: 'https://api.example.com/v2',
    headers: { Authorization: `Bearer ${token}` },
    timeout: 10_000,
    retry: 2, // the retry plugin gives the retry option
    use: [retry],
});

await api.get<User[]>('/users'); // GET https://api.example.com/v2/users with the token, 10 s per attempt, 2 retries
await api.delete('/orders/7');

const admin = api.extend({ headers: { 'X-Role': 'admin' } }); // keeps baseUrl, the token, timeout and retry
```

## The files and what each one does

| File | Kind | What it does | Who uses it |
| --- | --- | --- | --- |
| `src/Http.ts` | class | `extend(options)` merges the options into the settings of this client and returns `new Http(kit, settings)`, with `kit.with(use)` when plugins are given. `send()` applies the settings. | the caller |
| `src/Contract/ClientOptions.ts` | interface | `{ baseUrl?, headers?, timeout?, retry?, dedupe?, cache?, hooks?, init?, fetch?, errorAs? }`; `extend()` also takes `use`, the plugins to install ([Plugins](plugins.md)). | `extend()`, `Http` |
| `src/Request/BaseUrl.ts` | class, static | `resolve(base, url)`: joins the base and a relative URL with one slash, leaves an absolute URL as it is. | `Http.send()` |
| `src/Request/SameOrigin.ts`, `plugins/same-origin.ts` | class, static; plugin | `guard(base, url)` throws an `HttpError` for an absolute URL to another origin; the plugin gives it to `Kit` as its `guard` part | `Kit.part('guard')` from `Http.prepare()` when `sameOrigin` is on |

## Classes

```mermaid
classDiagram
    direction LR

    class Http {
        -Kit kit
        -ClientOptions defaults
        +extend(options) Http
        +send(url, init, options) Promise~Result~
        -transmit(request, options) Promise~Response~
    }

    class ClientOptions {
        <<interface>>
        baseUrl: string
        headers: HeadersInit
        timeout: number
        retry: Retry
    }

    class BaseUrl {
        +resolve(base, url)$ string
    }

    Http *-- ClientOptions : defaults
    Http ..> Http : extend() returns a new one
    Http ..> BaseUrl
    Http ..> Delivery : sends through
```

## How settings are merged

| Setting | `extend()` on a client that already has it | A request that sets it too |
| --- | --- | --- |
| `baseUrl` | replaced | — (an absolute URL skips it) |
| `headers` | merged; a header set again wins, `undefined` removes it | merged; the header of the request wins, `undefined` removes the header of the client |
| `timeout` | replaced | `.timeout(ms)` wins, `.timeout(0)` turns it off |
| `errorAs` | replaced | `.errorAs(format)` wins |
| `retry` (retry plugin) | replaced | `.retry(n)` wins, `.retry(0)` turns it off |
| `dedupe` | replaced | `.dedupe()` wins, `.dedupe(false)` turns it off |
| `cache` | replaced | `.cache()` wins, `.cache(false)` turns it off |
| `hooks` (hooks plugin) | appended: the hooks of the client first, then the new ones | — (hooks are set only on a client) |
| `init` (options of `fetch`) | merged field by field; a field set again wins | merged; `.init()` of the request wins, its method, body, headers, signal and keepalive always win |
| `fetch` | replaced | — (set only on a client) |
| `use` | added: the plugins of the client stay, a plugin installed again is skipped | — (plugins are installed only on a client) |

```mermaid
flowchart LR
    H["http<br/>no settings"] -->|"extend({ baseUrl, headers: Authorization })"| A["api<br/>baseUrl, Authorization"]
    A -->|"extend({ headers: X-Role })"| B["admin<br/>baseUrl, Authorization, X-Role"]
    A -->|"extend({ baseUrl: v3 })"| C["v3<br/>baseUrl v3, Authorization"]
```

`http`, `api`, `admin` and `v3` are four clients. Each one keeps its own settings; none of them can change another.
They share the decoders, which have no state; a client with new plugins gets a new `Kit` built from them. Each one has its own `Inflight` and `Store`, so
`dedupe` never joins requests of two clients and `cache` never answers one client with the response of another.

## Where the settings apply: `send()`

The settings are applied in `send()`, so the request object and the low-level `send()` behave the same:

1. `BaseUrl.resolve(baseUrl, url)` for a string or `URL`. A `Request` object is sent as it is, without `baseUrl`
   and the client headers (it already carries its own URL and headers); `timeout` and `retry` still apply.
2. The `init` of the client (`credentials`, `cache`, `dispatcher` on Node…) goes under the `RequestInit` of the
   request, then the client headers are copied into a new `Headers`, the headers of `init` are set on top, and the
   names the request set to `undefined` are deleted ([Removing a header](requests.md#removing-a-header)).
3. The options of the request go over the options of the client in one spread, `{ ...client, ...request }`: `timeout`,
   `retry`, `dedupe`, `cache` of the request win, and the client's apply when the request does not have the key.
4. The `beforeRequest` hooks get the result, the request goes out (through the sharings of dedupe and cache when they are installed), the
   `afterResponse` hooks get the response: see [Hooks and dedupe](hooks.md#hooks-and-dedupe-hooks-dedupe).

`http.sse()` uses steps 1, 2 and 4.

### Your own `fetch`

`http.extend({ fetch })` sends every request of the client through a function with the signature of `fetch`: a
wrapper that logs or measures, a stub in a test without replacing `globalThis.fetch`, the `fetch` a framework hands
to a page. `Kit.transport()` wraps it into the `Transport` of a request without progress, and calls it as a plain
function, so the global `fetch` itself may be passed: it throws "Illegal invocation" when called as a method.
`Http.exchange()` (the connections of `http.sse()` and `http.ndjson()`) uses it too, and so does `FetchTransport` of
the progress plugin for a request with a download listener. Only an upload listener goes through
`XMLHttpRequest`, and so not through this function.

```ts
const traced: Fetch = async (url, init) => {
    const started = performance.now();
    const response = await fetch(url, init);
    metrics.record(String(url), performance.now() - started);
    return response;
};
const api = http.extend({ fetch: traced, init: { credentials: 'include' } });
```

## `BaseUrl`: how the URL is joined

| `baseUrl` | URL of the request | Sent to |
| --- | --- | --- |
| `https://api.example.com/v2` | `/users` | `https://api.example.com/v2/users` |
| `https://api.example.com/v2/` | `/users` | `https://api.example.com/v2/users` |
| `https://api.example.com/v2/` | `users?page=2` | `https://api.example.com/v2/users?page=2` |
| `/api` | `/users` | `/api/users` |
| `https://api.example.com/v2` | `''` | `https://api.example.com/v2` |
| `https://api.example.com/v2` | `https://cdn.example.com/a.png` | `https://cdn.example.com/a.png` (absolute) |
| `https://api.example.com/v2` | `//cdn.example.com/a.png` | `//cdn.example.com/a.png` (absolute) |

Exactly one slash goes between the two parts. `new URL('/users', 'https://api.example.com/v2')` would give
`https://api.example.com/users` and lose `/v2`; `BaseUrl` does not do that. The query of the request is already in
the URL when it is joined.

## An absolute URL and the headers of the client: the same-origin plugin

An absolute URL skips `baseUrl`, and the request still gets the headers, the `init` and the hooks of the client. So
`Authorization` goes wherever the URL points, as in ky and axios. That is what a call to another API of your own needs,
but when the URL comes from outside (a link in a response, a query parameter, user input), the token can reach a
foreign server: axios fixed exactly this in 1.8.2 (CVE-2025-27152) with the option `allowAbsoluteUrls`.

The same-origin plugin adds the option `sameOrigin` ([ADR 0021](../../adr/en/0021-same-origin-plugin.md),
[HTTP-CLI-08](../../spec/en/client/HTTP-CLI-08.md)):

```ts
import { sameOrigin } from '@metapraxis/jext-http/same-origin';

const api = http.extend({
    use: [sameOrigin],
    baseUrl: 'https://api.example.com/v2',
    headers: { Authorization: `Bearer ${token}` },
    sameOrigin: true,
});

await api.get('/users'); // https://api.example.com/v2/users
await api.get('https://api.example.com/v1/users'); // the same origin: sent
await api.get(link); // link = 'https://evil.example.com/x': HttpError, status 0, nothing is sent
```

| `baseUrl` | URL | Result |
| --- | --- | --- |
| `https://api.example.com/v2` | `/users`, `users` | sent: a relative URL never leaves the base |
| `https://api.example.com/v2` | `https://api.example.com/v1/users` | sent: the same scheme, host and port |
| `https://api.example.com/v2` | `https://evil.example.com/x`, `http://api.example.com/x`, `https://api.example.com:8443/x`, `//evil.example.com/x`, `data:…` | `HttpError` with status `0`, not sent |
| `/api` or none, in a browser | an absolute URL | compared with the origin of the page |
| `/api` or none, outside a browser | an absolute URL | refused: there is no origin to compare it with |

- Unlike `allowAbsoluteUrls: false` of axios, an absolute URL on the own origin stays allowed.
- `Http.prepare()` asks `Kit.part('guard')` before the hooks run, so the check costs nothing when the option is off, and it
  covers a `Request` object given to `send()` too: such a request gets no client headers, but it gets the `init` of the
  client (`credentials: 'include'`).
- A URL that a `beforeRequest` hook sets is the code of the app and is not checked.
- Without the plugin, `sameOrigin` has the type `never`, and from JavaScript it gives
  `HttpError('No plugin adds "sameOrigin": …')` before anything is sent.

## Where it is tested

| What | Tests |
| --- | --- |
| `BaseUrl` | `tests/Unit/Request/BaseUrl/`: relative (the table above), absolute, no base, an empty URL |
| `Http.extend` | `tests/Unit/Http/Http.extend.*`: base URL, absolute URL, headers merged with the request, nested, replaced base URL, the original unchanged, timeout and `timeout(0)`, retry and `retry(0)`; `Http.send.extend` for the low-level call |
| `SameOrigin` | `tests/Unit/Request/SameOrigin/`: the same origin, other host, scheme, port, protocol-relative, `data:`; no base and a relative base outside a browser; the origin of the page in jsdom; `guard` throws with status `0` |
| `Kit.part` | `tests/Unit/Root/Kit/Kit.part.*`: the guard of the plugin, the error without it |
| `http` against a local server | `tests/Feature/Http/Http.extend`, `Http.same-origin` (another origin: nothing reaches the server), `.same` (the own origin), `.request` (a `Request` object), `.missing` (no plugin); the types: `Http.extend.use.types.same-origin` |
| over the wire | `tests/Integration/Http/Http.extend.base-url` (the server sees the path and the token) |
