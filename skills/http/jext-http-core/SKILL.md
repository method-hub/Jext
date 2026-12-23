---
name: jext-http-core
description: "Core API of @metapraxis/jext-http without plugins. Use when writing or reviewing requests with http.get/post/put/patch/delete/head/send, reading the { data, error, response } result, setting headers, query, body, timeout, signal, baseUrl, fetch init options, a custom fetch, extend(), unwrap() or .as() formats."
---

# jext-http-core

## Requests

```ts
import { http, HttpError } from '@metapraxis/jext-http';

const { data, error, response } = await http.get<User[]>('/api/users').query({ page: 2, tags: ['a', 'b'] });

await http.post('/api/users').body({ name: 'Alice' }); // an object is sent as JSON
await http.put('/api/files/1').body(file); // Blob, FormData, URLSearchParams, string, ReadableStream as they are
await http.get('/api/users', { query: { page: 2 }, timeout: 5000 }); // the same settings as an options object
await http.send<User>('/api/users/1', { method: 'GET' }, { timeout: 5000 }); // fetch(url, init) + decoding options
```

Methods: `get`, `head`, `delete`, `post`, `put`, `patch` take `<Data, ErrorData>` generics, a URL and optional
options; `send(url, init, options)` mirrors `fetch` and also accepts a `Request`. A method helper is lazy: it is
sent when awaited, so build the chain first and await it once.

Chain methods: `.headers()`, `.query()`, `.body()` (post, put, patch), `.signal()`, `.timeout(ms)`, `.keepalive()`,
`.init({ credentials, cache, mode, redirect, … })`, `.as(format)`, `.errorAs(format)`, `.unwrap()`. Plugins add more.

## The result

Every request resolves to `{ data, error, response }`:

- success: `data` is the decoded body, `error` is `null`, `response` is the `Response` (status, headers);
- failure: `data` is `null`, `error` is an `HttpError`: `status` (`0` when no response came: network error, timeout,
  abort), `data` (the decoded error body, typed by the second generic), `response`, `cause`, `message`.

```ts
const { data: user, error } = await http.get<User, ApiProblem>('/api/users/1');

if (error) {
    return error.status === 404 ? null : report(error.data); // ApiProblem | null
}

render(user);
```

`.unwrap()` returns the data or throws the `HttpError`, for code that wants exceptions (React Query, loaders).
`JSON.stringify(error)` gives a plain object for logs.

## Formats

The decoder follows Content-Type: JSON for `application/json` and `+json`, a string for `text/*`, otherwise the
plugins decide. `.as()` forces one: `.as('json')`, `.as('text')`, `.as('response')` (the raw `Response`, body unread).
Plugins add `.as('csv')`, `.as('xml')`, `.as('blob')` and others. `.as()` is for a 2xx body: when the server sends JSON
errors as `text/plain`, use `errorAs: 'json'` in `http.extend()` or `.errorAs('json')` on a request.

## A client

```ts
const api = http.extend({
    baseUrl: 'https://api.example.com/v2',
    headers: { Authorization: `Bearer ${token}` },
    timeout: 10_000,
    init: { credentials: 'include' },
    fetch: tracedFetch, // your own fetch: logs, tests, a framework's fetch
});

await api.get('/users'); // GET https://api.example.com/v2/users
await api.get('/public').headers({ Authorization: undefined }); // undefined removes a client header
const admin = api.extend({ headers: { 'X-Role': 'admin' } }); // inherits and overrides field by field
```

## Rules

- Never `try/catch` around a request to find HTTP errors: check `error`. Only `.unwrap()` throws.
- Timeout is per attempt, in ms; `0` turns off the client's timeout. A timeout gives `error.status === 0` and the
  message `The request timed out after N ms`.
- An aborted `signal` gives an error too, before or during the request.
- A request option or chain call wins over the client's option; `init` merges field by field.
- Do not read `response.body` after a success: it is already decoded into `data`. Use `.as('response')` to read it
  yourself.
- Without a plugin, its methods do not exist on the client type; in JavaScript they give an `HttpError` naming it.

## Common mistakes

- `const user = await http.get('/u')` and using `user.name`: the result is `{ data, error }`, destructure it.
- `JSON.stringify(body)` before `.body()`: pass the object, the client serialises it and sets Content-Type.
- Building the query by hand: use `.query()`, arrays repeat the key.
- Expecting `http.retry()` or `http.sse()` on the base client: install the plugin with `extend({ use })`.
