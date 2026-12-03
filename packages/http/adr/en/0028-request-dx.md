# 0028. http: unwrap, the raw response, removed headers, JSON errors and extra fetch fields

[Русская версия](../ru/0028-request-dx.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

A review of the API against ky, ofetch and axios found five places where an app writes code around jext that the
others do not need:

- Code that lets errors fly to one handler (a route loader, TanStack Query, SWR) has to turn `{ data, error }` into a
  throw by hand on every call, since a request never rejects ([0004](0004-result-instead-of-exceptions.md)).
- `Result.response` has its body read already, so a body the app reads on its own (a stream, a file saved in parts)
  needs `http.send()` and the raw `fetch` arguments.
- A header of the client (`Authorization`) cannot be left out of one request: `Headers` can only set a value.
- `JSON.stringify(error)` gives `{}`, so logs and error trackers lose the status and the body.
- Fields of `fetch` that the DOM types do not know (`dispatcher` of Node, `next` of Next.js) do not type-check in
  `.init()` without augmenting the global `RequestInit` of the whole app.

Dan accepted all five in one pull request.

## Decision

- **`.unwrap(): Promise<T>`** on every request: the data alone, the `HttpError` of the result thrown. Awaiting the
  request itself still never rejects; `unwrap()` is the only way to a throw, and the caller asks for it.
- **`.as('response')`**: `Formats` gets `response: Response`, and `FormatName` always includes `'response'`, on the core
  too. `Kit.pick()` returns the 2xx response with its body not read; an error body is still decoded into `error.data`.
- **`undefined` removes a header**: `.headers()`, the `headers` option of a request and of `extend()` take
  `HeadersInput` (`HeadersInit` or an object with `undefined` values). A request keeps its headers as a plain object
  with lower-case names (`HeaderFields`), so `Http.prepare()` takes a removed name out of the headers of the client
  after merging them. `extend()` removes it from the headers of the parent client.
- **`HttpError.toJSON()`** gives `{ name, message, status, url, data }`, `ValidationError.toJSON()` adds `issues` and
  `value`. The response and the cause are left out: neither turns into JSON.
- **`ExtraRequestInit`**: an empty interface that an app augments
  (`declare module '@metapraxis/jext-http' { interface ExtraRequestInit { dispatcher?: Dispatcher } }`); `FetchInit` is
  `Omit<RequestInit, …> & ExtraRequestInit`, so `.init()` and the `init` of a client accept the new fields and pass them
  to `fetch` as they are.

## Consequences

- The core grows from 3321 to 3478 bytes min + gzip (budget 4096). The core with every plugin grows from 10215 to
  10411 bytes, over its budget of 10240 (HTTP-NFR-01): the Size test fails, and the budget is decided in a pull request
  of its own (Dan, 2026-12-03: finish the features first, then decide).
- A request keeps `options.headers` as a plain object after `.headers()`, not a `Headers`; `FluentRequest.build()`
  makes the `Headers` sent to `fetch`.
- `unwrap()` is a second way to handle an error; the docs keep `{ data, error }` as the first one.

## Alternatives considered

- `null` to remove a header (axios): `undefined` is what ky uses, and what an optional field of an object already
  means.
- An option `throwHttpErrors` on the client (ky): a client-wide switch changes what every `await` returns, and the type
  of the result would depend on it; `unwrap()` is local and typed.
- `.as('response')` as a plugin: two lines of code, and the core is where `Result.response` lives.
- Augmenting the global `RequestInit`: works without jext, but changes the type of every `fetch` of the app.
