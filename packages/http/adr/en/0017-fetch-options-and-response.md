# 0017. http: options of `fetch`, your own `fetch`, and the response in a successful result

[Русская версия](../ru/0017-fetch-options-and-response.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

The audit of ky 2.2.0, ofetch 1.5.1 and axios 1.22.0 found three gaps that every one of them covers. A request of jext
passed to `fetch` only its method, body, headers, signal and keepalive: `credentials: 'include'`, `cache`, `mode`,
`redirect` or `dispatcher` (Node) needed a hook. A successful result was `{ data, error: null }`: the status and the
headers of a 2xx (`ETag`, `Location`, `X-Total-Count`) were out of reach. And a client could not send through a `fetch`
of its own (a wrapper for logs, a stub in a test). ky forwards every unknown option to `fetch` and has a `fetch` option,
ofetch's options extend `RequestInit` and it has `$fetch.raw()` and `createFetch({ fetch })`, axios has
`withCredentials`, `response.headers` and a custom `fetch` for its fetch adapter. The core was 3989 bytes min + gzip,
ofetch 4042.

## Decision

- `init` on a client and on a request (`.init()`, the `init` option) takes `FetchInit`: `RequestInit` without the
  method, body, headers, signal and keepalive, which have options of their own. The `init` of the client goes under the
  `RequestInit` of the request field by field (`Http.prepare()`), `extend()` merges the `init` of two clients the same
  way, and the method, body, headers, signal and keepalive of the request always win.
- `Result` gets `response: Response` on success and `response?: undefined` on an error, where the response, when there
  was one, stays in `error.response`. Destructuring `{ data, error, response }` compiles, and after `if (error)`
  TypeScript knows that `response` is a `Response`.
- `http.extend({ fetch })` takes a `Fetch`, `(url, init) => Promise<Response>`. `Kit.transport()` wraps it, or the
  global `fetch`, into the transport of a request without progress, called as a plain function so that the global
  `fetch` itself may be passed; `Http.exchange()` (the streams) uses it too. A request with a progress listener still
  goes through the progress plugin.

## Consequences

- The core grows by 41 bytes, to 4030 (3.94 KB): 12 bytes under ofetch. The constant transport `direct` is gone; a
  transport is built per request, which costs no measurable time (Performance tests, small GET and client, within the
  noise of the base). The next feature of the core must find its bytes or go into a plugin.
- `Result` is a wider public type. Code that reads `data` and `error` is unchanged; code that builds a successful
  `Result` by hand (a stub of `Sender`) must add `response`.
- A new lesson, `07.get.total`, reads a header of a 2xx with all six tools.

## Alternatives considered

- Every unknown option forwarded to `fetch`, as ky does: the options of a request and of a client would have to be split
  from the fields of `fetch` by name on every request, about 90 bytes; rejected for the nested `init`.
- `response` on both branches of `Result` (`Response | null` on an error): one more value to set on every error path,
  and a second place for what `error.response` already holds; rejected.
- Your own `fetch` as a plugin: no smaller in sum, and a plugin for one function reads worse than an option; rejected
  while the core is under ofetch.
