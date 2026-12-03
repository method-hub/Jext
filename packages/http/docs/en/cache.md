# Cache: the `cache` option

[Русская версия](../ru/cache.md)

The cache plugin keeps the responses of GET requests in memory, so a client does not ask the server again for what it
got a moment ago. `cache: { ttl, stale, limit }` on a client, or `.cache()` and the `cache` option on one request,
says for how long:

```ts
import { cache } from '@metapraxis/jext-http/cache';

const api = http.extend({ use: [cache], cache: { ttl: 60_000, stale: 300_000 } });

await api.get('/users'); // from the server
await api.get('/users'); // from memory for a minute, then at once while a request refreshes it for five more
await api.get('/users').cache(false); // from the server, the stored response stays; same as { cache: false }
await api.post('/users').body(user); // a 2xx drops /users, /users?page=2 and /users/42
api.clearCache(); // the user signed out: nothing stored is returned again
```

Decisions: [ADR 0018](../../adr/en/0018-cache-plugin.md), [ADR 0020](../../adr/en/0020-isolation-and-cancellation.md).
Requirements: [HTTP-REL-07](../../spec/en/reliability/HTTP-REL-07.md),
[HTTP-REL-08](../../spec/en/reliability/HTTP-REL-08.md), [HTTP-REL-09](../../spec/en/reliability/HTTP-REL-09.md),
[HTTP-REL-10](../../spec/en/reliability/HTTP-REL-10.md), [HTTP-REL-11](../../spec/en/reliability/HTTP-REL-11.md).

## The files and what each one does

| File | What it does |
| --- | --- |
| `src/Request/FluentRequest.ts`, `src/Contract/HttpRequest.ts` | `.cache()`, typed by `RequestCache` only on a client with the plugin. |
| `plugins/cache.ts` | The plugin: `{ name: 'cache', share: (next) => new Store(next) }`, typed `Plugin<'cache'>`. |
| `src/Delivery/Store.ts` | `Store`, the cache of one client: answers from memory, revalidates, stores a `200`, drops what a change made old. |
| `src/Contract/Cache.ts` | `Cache`, the option: `ttl`, `stale`, `limit`. |
| `src/Contract/Sharing.ts` | `Sharing` and `Run`: what stands between a client and the network, and how it calls the client back. |
| `src/Delivery/Inflight.ts` | The sharing of the dedupe plugin; `Store` uses one too, to send one refresh per key. |
| `src/Root/Kit.ts` | `Kit.share()` chains the sharings of the installed plugins. |
| `src/Http.ts` | `transmit()` hands every request to the sharing and fails an option no plugin handled. |

## Classes

```mermaid
classDiagram
    class Sharing {
        <<interface>>
        +share(request, options, run) Promise~Response~
        +clear() void
    }
    class Store {
        -entries Map~string, Entry~
        -flight Inflight
        -next Sharing
        -generation number
        +share(request, options, run) Promise~Response~
        +clear() void
        -answer(lookup) Promise~Response~
        -ask(lookup, signal) Promise~Response~
        -save(lookup, response) Promise~Response~
        -change(url, sent) Promise~Response~
        -drop(path) void
        +path(url)$ string
        -validators(sent, entry)$ Headers
        -copy(entry)$ Response
    }
    class Inflight {
        -next Sharing
        +share(request, options, run) Promise~Response~
        +key(url, init)$ string
        +clear() void
        +send(key, signal, start) Promise~Response~
    }
    class Kit {
        +share() Sharing
    }
    class Http {
        -sharing Sharing
        +clearCache() void
        -transmit(request, options) Promise~Response~
    }
    Sharing <|.. Store
    Sharing <|.. Inflight
    Store o-- Inflight : flight, one refresh per key
    Store o-- Sharing : next
    Kit ..> Sharing : chains share(next)
    Http o-- Sharing
```

## The chain of sharings

A sharing is what a plugin puts between a client and the network. `Extension.share` gets the sharing of the plugins
installed before it, `next`, and `Kit.share()` folds them in the order of `use`, so the last one installed stands in
front:

```mermaid
flowchart LR
    T["Http.transmit()"] -->|sharing installed| S1["Store.share()<br/>(cache, installed last)"]
    S1 -->|"options without cache"| S2["Inflight.share()<br/>(dedupe)"]
    S2 -->|"dedupe: false"| R["run(init, options)"]
    T -->|no sharing| R
    R --> C{"dedupe or cache<br/>still on?"}
    C -->|yes| M["Kit.missing(feature)"]
    C -->|no| D["Delivery.send()"]
```

Each sharing passes a request on with its own option off: `Inflight` with `dedupe: false`, `Store` without `cache`.
`run` of `Http` gets the options that reached it, so an option still on means no plugin handled it, and the request
fails with `No plugin adds "<feature>"` before anything is sent. A JavaScript caller can pass `cache` without the plugin;
TypeScript gives the option the type `never`.

`Http.send()` builds the options of a request as `{ ...client, ...request }`, so the `cache` of the client reaches the
sharing without code in the core, and `.cache(false)` on a request turns it off.

## How `Store` answers a GET

```mermaid
flowchart TD
    A["share(): GET, string URL,<br/>no progress, cache set"] --> K["key = Inflight.key(url, init)<br/>method, URL, headers,<br/>credentials, mode, cache, redirect"]
    K --> X{"signal aborted?"}
    X -->|yes| Y["the reason of the signal<br/>no copy, no request"]
    X -->|no| E{"stored entry?"}
    E -->|"age < ttl"| F["copy of the entry<br/>no request"]
    E -->|"age < ttl + stale"| S["copy of the entry at once<br/>+ ask() in the background"]
    E -->|"older, or none"| W["ask() and wait"]
    W --> V["If-None-Match, If-Modified-Since<br/>from the entry, unless the request sets them"]
    V --> N{"status"}
    N -->|"304 and an entry"| U["entry.time = now<br/>copy of the entry"]
    N -->|"200 without no-store"| P["save(): body as ArrayBuffer,<br/>status, headers; drop the oldest over limit"]
    N -->|"anything else"| O["the response as it is"]
```

1. `share()` lets in a GET with a string URL and no progress listener when `cache` is set. A HEAD, an OPTIONS, a
   `Request` object or a request with a listener goes on unchanged; a POST, PUT, PATCH or DELETE goes on and, when it
   gets a 2xx, drops stored responses (below).
2. The key is `Inflight.key()`: the method, the URL with its query, the headers after the `beforeRequest` hooks and
   `credentials`, `mode`, `cache`, `redirect` of `fetch`, so two users with different `Authorization`, or a request
   with cookies and one without them, never share a response. A request whose signal has already aborted fails at once
   with the reason of the signal, even when a fresh response is stored: as without the cache.
3. A fresh entry (`age < ttl`) gives a copy at once. A stale one (`age < ttl + stale`) gives a copy at once and starts
   `ask()` without the caller's signal; a failed refresh is ignored and the entry stays.
4. Otherwise the caller waits for `ask()`. Refreshes of one key go through `this.flight`, an `Inflight` of the store: the
   server gets one request, and a caller that aborts stops only its own wait.
5. `ask()` adds the validators of the stored response and sends the request to `next` or to `run`, with retries and a
   timeout as usual. A `304` with an entry renews the time of the entry and returns its copy with status 200. A `200`
   without `Cache-Control: no-store` is read once into an `ArrayBuffer` and stored; the newest entry goes last in the
   `Map`, and the first ones go while there are more than `limit` (100). Any other response goes back as it is.
6. Every caller gets `new Response(body.slice(0), { status, statusText, headers })`: a body can be read only once.

## What a change drops

A POST, PUT, PATCH or DELETE that gets a 2xx calls `drop()` with its path: the URL without query, fragment and
trailing slash (`Store.path()`). An entry is dropped when its path is the same, below it or above it:

| Request | Dropped | Kept |
| --- | --- | --- |
| `POST /users` | `/users`, `/users?page=2`, `/users/42` | `/posts` |
| `DELETE /users/42` | `/users/42`, `/users/42/posts`, `/users` | `/users/7`, `/posts` |
| `PATCH /users/42` with a 409 | nothing | everything |

## What is stored and what is not

| Case | Result |
| --- | --- |
| a GET with `cache` within `ttl` | no request, a copy of the stored response, `response.status` 200 |
| within `ttl + stale` | the stored copy at once, one request refreshes it in the background |
| after that, with `ETag` or `Last-Modified` | a request with `If-None-Match`, `If-Modified-Since`; a `304` gives the stored body |
| a 201, 204, 404, 500, or a 200 with `Cache-Control: no-store` | not stored |
| the same URL with other headers or query | another entry |
| the same URL with other `credentials`, `mode`, `cache` or `redirect` | another entry |
| a signal that has already aborted | `HttpError` with status `0` and the reason of the signal in `cause`, also on a hit |
| `api.clearCache()` | nothing stored is returned again; a request in flight answers its caller, but is not stored |
| `.cache(false)` on a request, or no `cache` | the server, the stored response stays |
| HEAD, a `Request` object, a progress listener | the server, never stored |
| two clients made by `extend()` | each has its own `Store` |
| `cache` without the plugin (JavaScript) | `HttpError('No plugin adds "cache": …')`, nothing is sent |

## Sign-in and sign-out: `clearCache()`

The key holds the headers, so a token in `Authorization` keeps the responses of two users apart. Cookies are not in
the key: the browser adds them after the plugin, and the plugin cannot see them. A client with the cache plugin
therefore has `api.clearCache()`, like `queryClient.clear()` of TanStack Query or `clearStore()` of Apollo:

```ts
const api = http.extend({ use: [cache], cache: { ttl: 60_000 }, init: { credentials: 'include' } });

await signOut();
api.clearCache(); // the next api.get('/me') asks the server
```

- In a browser, call it when the user signs in or out.
- On a server, do not share one client with the cache between users: create it for each incoming request.
- `clearCache()` calls `clear()` down the chain of sharings: `Store` drops its entries, replaces its `Inflight` of
  refreshes and raises `generation`, so a refresh sent before the call answers its caller but is not stored;
  the `Inflight` of the dedupe plugin forgets its requests in flight.

Hooks run around the cache: `beforeRequest` before the key is taken, `afterResponse` on the copy a caller gets, also
when it comes from memory. In a browser the HTTP cache of the browser still works under the plugin: the plugin saves
the request and the decoding, the browser cache saves the network.

## Step by step

`api = http.extend({ use: [cache], cache: { ttl: 60_000 } })`, the server sends `ETag: "v1"`:

| Step | Call | What happens |
| --- | --- | --- |
| 1 | `api.get('/users')` | no entry: `ask()`, the server gives `200`, `save()` keeps the body and `ETag` |
| 2 | `api.get('/users')` 10 s later | `age < ttl`: a copy, no request |
| 3 | `api.get('/users')` 2 min later | expired: `ask()` with `If-None-Match: "v1"`, the server gives `304`, a copy of the entry |
| 4 | `api.post('/users')` | `201`: `/users` is dropped |
| 5 | `api.get('/users')` | no entry: the server, a new `200` is stored |

## Where it is tested

| What | Tests |
| --- | --- |
| `Store` | `tests/Unit/Delivery/Store/`: fresh, stale with a refresh in the background, expired, `ETag` and `Last-Modified` with a 304, not stored (404, 201, `no-store`), off (no `cache`, `false`, HEAD, `Request`, listener), a change drops related paths, a failed change keeps them, `limit`, one refresh for two misses, a failed refresh keeps the entry, `next` gets the request without `cache`, `Store.path()`, an aborted signal on a hit, `clear()`, a refresh in flight not stored after `clear()`, `clear()` of the next sharing |
| the request object | `FluentRequest.cache`, `.off`, `.immutable`; the types: `Http.extend.use.types.cache` |
| `Kit` | `tests/Unit/Root/Kit/Kit.share.chain`: the last plugin in front, with the earlier one as `next` |
| `Inflight` | `tests/Unit/Delivery/Inflight/Inflight.share.*`: shares only with `dedupe` on |
| `http` against a local server | `tests/Feature/Http/Http.cache` (one request for two), `.chain` (`.cache()`), `.etag` (a 304), `.stale`, `.change` (a POST), `.off` (`cache: false`), `.dedupe` (both plugins in either order), `.dedupe.missing`, `.credentials` (with and without cookies), `.aborted` (a hit with an aborted signal), `.clear` (`clearCache()`), `Http.core.cache` (no plugin); the types: `Http.extend.use.types.clear-cache` |
| the lesson | `tests/Feature/Examples/Examples.cache.ttl`: `[1, 1]` from all six tools |
