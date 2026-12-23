# Request object

[Русская версия](../ru/requests.md)

`http.get()`, `http.post()` and the other method helpers do not send anything. They return a **request object**:
a description of a request (method, URL, options) that can be refined link by link and is sent when it is
awaited ([ADR 0005](../../adr/en/0005-request-object.md)).

```ts
const { data, error } = await http
    .post<User, ApiError>('/api/users')
    .headers({ Authorization: `Bearer ${token}` })
    .query({ invite: true })
    .body({ name: 'Alice' });

await http.post<User>('/api/users', { headers: { Authorization: `Bearer ${token}` }, query: { invite: true }, body: { name: 'Alice' } }); // the same request
```

## The files and what each one does

| File | Kind | What it does | Who uses it |
| --- | --- | --- | --- |
| `src/Request/FluentRequest.ts` | class | Holds one request (`Target`: method, URL, options). Chain methods return a new `FluentRequest`; `then()` builds the URL and `RequestInit` and sends them once. | `Http.get/post/…` create it |
| `src/Request/Encoder.ts` | class, static | Turns a `.body()` value into what `fetch` sends and says which Content-Type it needs. | `FluentRequest.init()` |
| `src/Request/QueryString.ts` | class, static | Appends query parameters to a URL string. | `FluentRequest.url()` |
| `src/Request/HeaderFields.ts` | class, static | `record()` keeps headers as a plain object with lower-case names, where `undefined` marks a removed header; `apply()` sets them on a `Headers` and deletes the removed ones. | `FluentRequest.headers()`, `FluentRequest.build()`, `Http.extend()`, `Http.prepare()` |
| `src/Contract/HttpRequest.ts` | interfaces | `HttpRequest<T, E>` (headers, query, signal, keepalive, timeout, retry, onDownloadProgress, as, schema, then) and `BodyRequest<T, E>` (+ body, onUploadProgress): what the caller is allowed to see. | return types of `Http.get/post/…` |
| `src/Contract/RequestOptions.ts` | interfaces | `RequestOptions` and `BodyRequestOptions`: the options object, named like the chain methods. | second argument of `Http.get/post/…` |
| `src/Contract/Query.ts` | types | `QueryValue` and `Query`: what `.query()` accepts. | `query()`, `QueryString` |
| `src/Contract/Payload.ts` | type | What `.body()` accepts. | `body()`, `Encoder` |
| `src/Contract/Sender.ts` | interface | `send(url, init, options): Promise<Result>`: the only thing `FluentRequest` knows about the client. | `Http` implements it |
| `src/Contract/SendOptions.ts` | interface | `{ format?, schema?, timeout?, retry? }`: what `.as()`, `.schema()`, `.timeout()` and `.retry()` hand to `send()`. | `FluentRequest.dispatch()`, `Http.send()` |

## Classes

```mermaid
classDiagram
    direction LR

    class Http {
        +send(url, init, options) Promise~Result~
        +get(url, options) HttpRequest
        +post(url, options) BodyRequest
        -request(method, url, options) FluentRequest
    }

    class Sender {
        <<interface>>
        +send(url, init, options) Promise~Result~
    }

    class HttpRequest~T~ {
        <<interface>>
        +headers(headers) HttpRequest
        +query(query) HttpRequest
        +signal(signal) HttpRequest
        +keepalive(enabled) HttpRequest
        +timeout(ms) HttpRequest
        +retry(retry) HttpRequest
        +dedupe(enabled) HttpRequest
        +onDownloadProgress(listener) HttpRequest
        +as(format) HttpRequest
        +schema(schema) HttpRequest
        +then(onFulfilled, onRejected) Promise
    }

    class BodyRequest~T~ {
        <<interface>>
        +body(body) BodyRequest
        +onUploadProgress(listener) BodyRequest
    }

    class FluentRequest~T~ {
        -Sender sender
        -Target target
        -Promise pending
        +headers(headers) FluentRequest
        +query(query) FluentRequest
        +body(body) FluentRequest
        +signal(signal) FluentRequest
        +keepalive(enabled) FluentRequest
        +timeout(ms) FluentRequest
        +retry(retry) FluentRequest
        +onUploadProgress(listener) FluentRequest
        +onDownloadProgress(listener) FluentRequest
        +as(format) FluentRequest
        +schema(schema) FluentRequest
        +then(onFulfilled, onRejected) Promise
        -dispatch() Promise~Result~
        -with(options) FluentRequest
        -url() string
        -init() RequestInit
    }

    class Target {
        <<interface>>
        method: string
        url: string
        options: BodyRequestOptions
    }

    class Encoder {
        +encode(payload)$ body and contentType
        -native(payload)$ boolean
    }

    class QueryString {
        +append(url, query)$ string
        -encode(query)$ string
        -separator(base)$ string
    }

    Sender <|.. Http
    HttpRequest <|-- BodyRequest
    BodyRequest <|.. FluentRequest
    FluentRequest o-- Sender
    FluentRequest *-- Target
    FluentRequest ..> Encoder
    FluentRequest ..> QueryString
    Http ..> FluentRequest : creates
```

## The life of a request

```mermaid
sequenceDiagram
    participant C as caller
    participant H as Http
    participant R as FluentRequest
    participant Q as QueryString
    participant E as Encoder
    participant F as fetch

    C->>H: post('/api/users')
    H->>R: new FluentRequest(this, { method: 'POST', url, options: {} })
    H-->>C: request 1
    C->>R: headers({ Authorization })
    R-->>C: request 2 (new object)
    C->>R: body({ name: 'Alice' })
    R-->>C: request 3 (new object)
    Note over C,R: nothing has been sent yet
    C->>R: await → then()
    R->>R: pending is null → dispatch()
    R->>Q: append(url, query)
    Q-->>R: url
    R->>E: encode(body)
    E-->>R: { body: JSON string, contentType: 'application/json' }
    R->>H: send(url, init, { format, schema, timeout, retry, onUploadProgress, onDownloadProgress })
    H->>F: fetch(url, init)
    F-->>H: Response
    H-->>R: Result
    R-->>C: { data, error }
    Note over R: pending keeps the promise: a second await gets the same Result
```

## Step by step

What each link stores, for the request from the example at the top. Header names come out in lower case
because they are kept in a `Headers` object.

| Call | New object? | `target.options` after it |
| --- | --- | --- |
| `http.post('/api/users')` | #1 | `{}` |
| `.headers({ Authorization: 'Bearer t' })` | #2 | `{ headers: Headers { authorization: 'Bearer t' } }` |
| `.query({ invite: true })` | #3 | `{ headers: …, query: { invite: true } }` |
| `.body({ name: 'Alice' })` | #4 | `{ headers: …, query: …, body: { name: 'Alice' } }` |

`await` on #4 calls `then()`, which builds the arguments of `send()`:

```ts
url  = '/api/users?invite=true'                  // url(): QueryString.append(target.url, options.query)
init = {                                         // init()
    method: 'POST',
    headers: Headers { authorization: 'Bearer t', 'content-type': 'application/json' },
    body: '{"name":"Alice"}',                    // Encoder.encode(options.body)
    signal: null,                                // options.signal ?? null
    keepalive: false,                            // options.keepalive ?? false
}
options = { format: undefined, schema: undefined, timeout: undefined, retry: undefined } // nothing chosen: Content-Type, no limits
```

## Immutable links and reuse

Every chain method calls the private `with(options)`. It copies `target.options`, merges the new value into the
copy and returns a new `FluentRequest` with the same `sender`, method and URL. The object it was called on does
not change.

- `headers()` copies the existing headers into a new `Headers` and sets the new ones on top: a header given
  again replaces the old value, the others stay.
- `query()` spreads the old and the new object: a key given again replaces the old value.
- `body()`, `signal()`, `keepalive()`, `timeout()`, `retry()`, `onUploadProgress()`, `onDownloadProgress()`, `as()`
  and `schema()` replace the old value: `.as('text').as('json')`
  decodes JSON.

That makes a prepared request a safe template:

```ts
const users = http.get<User[]>('/api/users').headers({ Authorization: `Bearer ${token}` });

const [first, second] = await Promise.all([users.query({ page: 1 }), users.query({ page: 2 })]);
// two requests, both with the token; users itself was never sent and is unchanged
```

```mermaid
flowchart LR
    A["users<br/>headers: Authorization"] -->|"query({ page: 1 })"| B["new request<br/>?page=1"]
    A -->|"query({ page: 2 })"| C["new request<br/>?page=2"]
```

The only field that changes is the private `pending`: the cache of this one object's promise. A new object
starts with `pending = null`, so it sends its own request.

## Sent on `await`, and only once

`FluentRequest` is a *thenable*: it has a `then()` method, and `await` calls it. That is why nothing happens
until the request is awaited. A `Promise` would start working as soon as it was created, before the chain could
add headers or a body.

```ts
public then(onFulfilled, onRejected) {
    this.pending = this.pending ?? this.dispatch();   // first call: build and send; later calls: reuse
    return this.pending.then(onFulfilled, onRejected);
}
```

- `await request` twice, or `Promise.all([request, request])`, sends one request and gives the same `Result`.
- A request object works anywhere a `PromiseLike` is expected. It has no `catch()` or `finally()`; wrap it as
  `Promise.resolve(request)` when you need them. You rarely do, because the result never rejects.
- `dispatch()` catches errors thrown while the request is being built (today only a body that `JSON.stringify`
  cannot serialize, such as an object that refers to itself). It turns them into
  `{ data: null, error: HttpError }` with `status: 0` and the error in `cause`, and sends nothing. So the
  request object keeps the promise of `send()`: it never throws.

## `HttpRequest` and `BodyRequest`: who gets `body()`

One class, `FluentRequest`, implements both interfaces. What the caller can call depends on the type the helper
returns:

| Helper | Returns | `body()` |
| --- | --- | --- |
| `get`, `head` | `HttpRequest<T, E>` | not available, so `http.get(url).body()` does not compile |
| `post`, `put`, `patch`, `delete` | `BodyRequest<T, E>` | available |

`onUploadProgress()` follows the same rule: only a request with a body has something to upload.

Each method of `BodyRequest` returns `BodyRequest` again, so `.headers()` after `.post()` still has `body()`.
The interfaces name their own type instead of `this` because `FluentRequest` returns a new object, not the same
one. At runtime the method still exists on a GET request: the check is done by the compiler only.
`head<T = null>` defaults to `null`, because a HEAD response has no body.

## Options object = chain

The second argument of every helper has the same names as the chain methods:

| Option | Same as | Type |
| --- | --- | --- |
| `headers` | `.headers()` | `HeadersInput` (`HeadersInit`, or an object whose `undefined` values remove a header) |
| `query` | `.query()` | `Query` |
| `signal` | `.signal()` | `AbortSignal` |
| `keepalive` | `.keepalive()` | `boolean` |
| `init` | `.init()` | `FetchInit` (`RequestInit` without method, body, headers, signal, keepalive, with the fields of `ExtraRequestInit`) |
| `as` | `.as()` | `Format` |
| `schema` | `.schema()` | `StandardSchema` |
| `timeout` | `.timeout()` | `number` |
| `retry` | `.retry()` (retry plugin) | `Retry` (`number \| RetryOptions`) |
| `onDownloadProgress` | `.onDownloadProgress()` | `ProgressListener` |
| `onUploadProgress` (post, put, patch, delete only) | `.onUploadProgress()` | `ProgressListener` |
| `body` (post, put, patch, delete only) | `.body()` | `Payload` |

`Http.request()` puts the options object into `target.options` of the first `FluentRequest`. Chain methods
called afterwards merge into it by the rules above, so both styles can be mixed:
`http.get(url, { headers }).query({ page: 2 })`.

One difference: `as` and `schema` in the options object are applied at runtime the same way, but they do not
change the type of `data`. TypeScript infers a type only from a call: write `.as('csv')` or `.schema(User)` in
the chain when the type matters.

## `Encoder`: how `body()` is sent

`Encoder.encode(payload)` returns `{ body, contentType }`. `FluentRequest.init()` puts `body` into `RequestInit`
and sets `Content-Type` to `contentType` only when it is not `null` and the caller has not set Content-Type.

| The value passed to `body()` | What `fetch` sends | Content-Type |
| --- | --- | --- |
| `null` or no `body()` call | no body | not set |
| a string | the string | `text/plain;charset=UTF-8`, set by `fetch` |
| `FormData` | multipart | `multipart/form-data; boundary=…`, set by `fetch` |
| `URLSearchParams` | `a=1&b=2` | `application/x-www-form-urlencoded;charset=UTF-8`, set by `fetch` |
| `Blob` / `File` | the bytes | the Blob's `type`, set by `fetch` |
| `ArrayBuffer`, typed array, `DataView` | the bytes | not set |
| `ReadableStream` | the stream, with `duplex: 'half'` (`fetch` requires it in Node and Chromium); sent once, never repeated | not set |
| any other object, an array, a number, a boolean | `JSON.stringify(value)` | `application/json` |
| an object `JSON.stringify` cannot handle | nothing is sent | the result is an `HttpError`, see above |

Native bodies are passed through on purpose. For `FormData` only `fetch` knows the multipart boundary, so a
Content-Type set by hand would break the request.

## `QueryString`: how `query()` is added to the URL

`QueryString.append(url, query)` works on the URL string, so relative URLs (`/api/users`) work too.

| URL | `query` | Result |
| --- | --- | --- |
| `/api/users` | `{ page: 2 }` | `/api/users?page=2` |
| `/api/users?sort=name` | `{ page: 2 }` | `/api/users?sort=name&page=2` |
| `/api/users` | `{ tags: ['a', 'b'] }` | `/api/users?tags=a&tags=b` |
| `/api/users` | `{ a: null, b: undefined, c: 1 }` | `/api/users?c=1` |
| `/api/users` | `{ n: 0, active: false, q: '' }` | `/api/users?n=0&active=false&q=` |
| `/search` | `{ q: 'a&b' }` | `/search?q=a%26b` |
| `/page#top` | `{ x: 1 }` | `/page?x=1#top` |
| `/api/users?` | `{ page: 1 }` | `/api/users?page=1` |
| `/api/items&` | `{ page: 1 }` | `/api/items&?page=1` (without `?` the `&` is part of the path) |
| `/api/users` | `{ a: null }` | `/api/users` (unchanged) |

Only `null` and `undefined` are dropped. `0`, `false` and `''` are real values and stay. Values are encoded by
`URLSearchParams`, so a space becomes `+`.

## Why `Sender`

`FluentRequest` does not import `Http` or call `fetch`. It gets a `Sender`, an interface with one method
`send(url, init, options)`, which `Http` implements. That keeps the dependency one-way (`Http` → `FluentRequest`),
and lets unit tests pass a `vi.fn()` as the sender and look at the exact `url`, `init` and `options` the
request produced.
The transport stage (XHR for upload progress) will plug in behind the same interface.

## Removing a header

`.headers({ Authorization: undefined })` removes a header, even one the client sets for every request: a public
endpoint of an API whose client carries a token, a request to another service through the same client. `Headers` can
hold only a value, so `FluentRequest` keeps the headers as a plain object with lower-case names (`HeaderFields.record()`):
`undefined` stays in it. `build()` sends only the headers with a value; `Http.prepare()` merges the headers of the client
under those of the request and then deletes the names the request set to `undefined` (`HeaderFields.apply()`).

```ts
const api = http.extend({ headers: { Authorization: `Bearer ${token}` } });

await api.get('/public/stats').headers({ Authorization: undefined }); // sent without Authorization
await api.get('/public/stats', { headers: { authorization: undefined } }); // the same, any case
```

## `unwrap()`: the data or a throw

`await request` never rejects. Code that hands errors to one handler (a route loader, TanStack Query, SWR) asks for a
throw with `.unwrap()`: it awaits the request, throws its `HttpError` (or `ValidationError`) and otherwise returns the
data alone, typed `T` without `null` ([ADR 0028](../../adr/en/0028-request-dx.md)).

```ts
useQuery({ queryKey: ['user', id], queryFn: () => http.get<User>(`/api/users/${id}`).unwrap() });
```

## Fields of `fetch` your runtime adds: `ExtraRequestInit`

The DOM types know only the standard fields of `RequestInit`. Declare the fields of your runtime or framework once,
and `.init()` and the `init` of a client accept them:

```ts
declare module '@metapraxis/jext-http' {
    interface ExtraRequestInit {
        dispatcher?: import('undici').Dispatcher; // Node: a proxy or a pool
        next?: { revalidate?: number | false; tags?: string[] }; // Next.js
    }
}

await http.get('/api/posts').init({ next: { revalidate: 60 } });
```

## Where it is tested

| What | Tests |
| --- | --- |
| `FluentRequest` | `tests/Unit/Request/FluentRequest/`, with a stub `Sender`: lazy, once, merging, encoding, immutability, reuse, options = chain, an unbuildable body, `as` and `schema` (what reaches `send()` and the inferred types) |
| `Encoder` | `tests/Unit/Request/Encoder/` |
| `QueryString` | `tests/Unit/Request/QueryString/` (the table above) |
| helpers on `Http` | `tests/Unit/Http/Http.request.method`, `Http.get.*`, `Http.post.*`, `Http.get.body.forbidden` (the compile-time check) |
| over the wire | `tests/Integration/Http/Http.post.json`, `Http.get.query`, `Http.put.form-data`, `Http.patch.urlencoded`, `Http.delete`, `Http.delete.json`, `Http.get.aborted` (a local server echoes what it received) |
