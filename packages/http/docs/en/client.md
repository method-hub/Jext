# Shared settings: `extend()`

[Русская версия](../ru/client.md)

An API is called with the same base URL and the same token every time. `http.extend(options)` returns a **new**
client whose every request carries these settings, and leaves the client it was called on unchanged
([ADR 0007](../../adr/en/0007-extend-timeout-retry.md)).

```ts
const api = http.extend({
    baseUrl: 'https://api.example.com/v2',
    headers: { Authorization: `Bearer ${token}` },
    timeout: 10_000,
    retry: 2,
});

await api.get<User[]>('/users'); // GET https://api.example.com/v2/users with the token, 10 s per attempt, 2 retries
await api.delete('/orders/7');

const admin = api.extend({ headers: { 'X-Role': 'admin' } }); // keeps baseUrl, the token, timeout and retry
```

## The files and what each one does

| File | Kind | What it does | Who uses it |
| --- | --- | --- | --- |
| `src/Http.ts` | class | `extend(options)` merges the options into the settings of this client and returns `new Http(kit, settings)`, with `kit.with(use)` when plugins are given. `send()` applies the settings. | the caller |
| `src/Contract/ClientOptions.ts` | interface | `{ baseUrl?, headers?, timeout?, retry?, dedupe?, cache?, hooks?, init?, fetch? }`; `extend()` also takes `use`, the plugins to install ([Plugins](plugins.md)). | `extend()`, `Http` |
| `src/Request/BaseUrl.ts` | class, static | `resolve(base, url)`: joins the base and a relative URL with one slash, leaves an absolute URL as it is. | `Http.send()` |

## Classes

```mermaid
classDiagram
    direction LR

    class Http {
        -Kit kit
        -ClientOptions defaults
        +extend(options) Http
        +send(url, init, options) Promise~Result~
        -deliver(url, init, options) Promise~Response~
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
| `headers` | merged; a header set again wins | merged; the header of the request wins |
| `timeout` | replaced | `.timeout(ms)` wins, `.timeout(0)` turns it off |
| `retry` | replaced | `.retry(n)` wins, `.retry(0)` turns it off |
| `dedupe` | replaced | `.dedupe()` wins, `.dedupe(false)` turns it off |
| `cache` | replaced | the `cache` option of the request wins, `cache: false` turns it off |
| `hooks` | appended: the hooks of the client first, then the new ones | — (hooks are set only on a client) |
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
   request, then the client headers are copied into a new `Headers`, and the headers of `init` are set on top.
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
`Http.exchange()` (the connections of `http.sse()` and `http.ndjson()`) uses it too. A request with a progress
listener goes through the transport of the progress plugin, `XMLHttpRequest`, and not through this function.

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

## Where it is tested

| What | Tests |
| --- | --- |
| `BaseUrl` | `tests/Unit/Request/BaseUrl/`: relative (the table above), absolute, no base, an empty URL |
| `Http.extend` | `tests/Unit/Http/Http.extend.*`: base URL, absolute URL, headers merged with the request, nested, replaced base URL, the original unchanged, timeout and `timeout(0)`, retry and `retry(0)`; `Http.send.extend` for the low-level call |
| `http` against a local server | `tests/Feature/Http/Http.extend` |
| over the wire | `tests/Integration/Http/Http.extend.base-url` (the server sees the path and the token) |
