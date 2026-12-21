# Auth, queue, pages and mocks: `auth`, `queue`, `.paginate()`, `mock()`

[Русская версия](../ru/auth-queue-pages.md)

Four plugins for what a real app adds around its requests: a token that expires, an API that allows a few requests at
a time, a list split into pages, and tests that must not reach the network. Each one is a subpath export, so an app
pays only for what it imports ([ADR 0027](../../adr/en/0027-auth-queue-paginate-mock-plugins.md), requirements
[HTTP-CLI-10](../../spec/en/client/HTTP-CLI-10.md), [HTTP-REL-15](../../spec/en/reliability/HTTP-REL-15.md),
[HTTP-REQ-10](../../spec/en/requests/HTTP-REQ-10.md), [HTTP-CLI-11](../../spec/en/client/HTTP-CLI-11.md)).

```ts
import { http } from '@metapraxis/jext-http';
import { auth } from '@metapraxis/jext-http/auth';
import { queue } from '@metapraxis/jext-http/queue';
import { paginate } from '@metapraxis/jext-http/paginate';

const api = http.extend({
    baseUrl: 'https://api.example.com',
    use: [auth, queue, paginate],
    auth: { token: () => session.token, refresh: () => session.renew() },
    queue: { limit: 4, rate: { count: 10, per: 1000 } },
});

for await (const { data: users, error } of api.get<User[]>('/users').paginate()) {
    if (error) break;
    table.add(users);
}
```

## The files and what each one does

| File | Kind | What it does | Who uses it |
| --- | --- | --- | --- |
| `src/Contract/Auth.ts` | interface, type | `Auth { token, refresh?, scheme? }`, `Token` | `ClientOptions.auth`, `Authorizer` |
| `src/Delivery/Authorizer.ts` | class, plugin | `send(auth, request, send)` signs a request, renews the token once after a 401 and sends the request again | the auth plugin |
| `src/Contract/QueueOptions.ts` | interfaces | `QueueOptions { limit?, rate? }`, `Rate { count, per }` | `ClientOptions.queue`, `Queue` |
| `src/Delivery/Queue.ts` | class, plugin | a `Sharing` that wraps `run`, so a request waits for a place before it reaches the network; `hold()` holds back the requests of a group with `rate` too | the queue plugin, `Group` |
| `src/Contract/Group.ts` | types | `Grouped`, `Requests`, `GroupOptions`, `Outcome` and the types that map the requests to their data and results | `Grouping`, `Group` |
| `src/Delivery/Group.ts` | class, plugin | `run(mode, requests, options)` sends a group and ends it like `all`, `allSettled`, `any` or `race` | the queue plugin, `Http.all()` and the others |
| `src/Contract/Pagination.ts` | interface, types | `Pagination<T> { next?, max? }`, `NextPage<T>`, `Page<T, E>` | `.paginate()`, `Pager` |
| `src/Delivery/Pager.ts` | class, plugin | `walk(page, options)` gives the result of each page, finds the next one by `Link` or `next()` | the paginate plugin |
| `src/Contract/Mock.ts` | interface, types | `Routes`, `MockRequest { request, url, params }`, `MockAnswer`, `MockHandler` | `mock()`, `Mocker` |
| `src/Transport/Mocker.ts` | class, plugin | `fetch(url, init)` answers from the first route that matches | `mock()` |
| `plugins/auth.ts`, `queue.ts`, `paginate.ts`, `mock.ts` | plugins | the `Extension` of each: `authorize`, `share` and `group`, `paginate`, `fetch` | `http.extend({ use })` |

How the core reaches them: `Http.signed()` calls `kit.part('authorize', 'auth')` when the client has `auth`;
`Kit.share()` chains `Queue` with the sharings of dedupe and cache; `FluentRequest.paginate()` asks the sender
(`Http.paginate()`), which calls `kit.part('paginate', 'paginate')`; `Kit.fetch()` gives the `fetch` of `mock()`
before the `fetch` of the client and the global one.

```mermaid
classDiagram
    direction LR

    class Http {
        -Kit kit
        +paginate(page, options) AsyncIterable~Result~
        -signed(outgoing, send) Promise~Response~
        -hooked(outgoing, send) Promise~Response~
        -transmit(request, options) Promise~Response~
    }
    class Kit {
        +fetch(send) Fetch
        +share() Sharing
        +part(key, feature) Extension[key]
    }
    class Authorizer {
        +send(auth, request, send)$ Promise~Response~
        -renew(auth, response)$ Promise~void~
        -sign(auth, request, token)$ Outgoing
    }
    class Queue {
        -Sharing inner
        -waiting
        -starts
        -active
        +share(request, options, run) Promise~Response~
        +clear() void
    }
    class Pager {
        +walk(page, options)$ AsyncIterable~Result~
        -link(header)$ string
    }
    class Mocker {
        -Route[] routes
        +fetch(url, init) Promise~Response~
    }
    class FluentRequest {
        +paginate(options) AsyncIterable~Result~
        -at(url) FluentRequest
    }

    Http o-- Kit
    Kit ..> Authorizer : auth
    Kit ..> Queue : queue
    Kit ..> Pager : paginate
    Kit ..> Mocker : mock
    FluentRequest ..> Http : paginate
    Sharing <|.. Queue
```

## auth

`auth: { token, refresh, scheme }` signs every request of the client. `token()` is asked before each request, so a
token renewed elsewhere (another tab, a login form) is used at once; it may return a promise. `scheme` is the word
before the token, `'Bearer'` by default.

```ts
const api = http.extend({
    use: [auth],
    auth: {
        token: () => localStorage.getItem('token'),
        refresh: async () => {
            const { data } = await http.post<{ token: string }>('/login/refresh').body({ refresh: refreshToken });
            localStorage.setItem('token', data?.token ?? '');
        },
    },
});
```

Step by step, `api.get('/me')` with an expired token:

1. `Http.send()` → `deliver()` → `signed()`: the client has `auth`, so it calls the `authorize` part with the request
   after `baseUrl` and the client headers (`prepare()`), and a function that sends a request through the hooks.
2. `Authorizer.send()` copies the headers of the request. A request with its own `Authorization` (`Basic …` for one
   call) is sent as it is: no token is asked, a 401 is returned.
3. `token()` gives `'old'`; the request goes with `Authorization: Bearer old` through the hooks (they see the signed
   request), the queue, retries and the transport. The server answers 401.
4. The status is 401, `refresh` is set and the body is not a `ReadableStream` (a stream cannot be sent twice), so the
   request may be repeated. `token()` is asked again: when it is still `'old'`, nobody renewed it while the request was
   in flight, and `renew()` calls `refresh()`.
5. `renew()` keeps the promise of `refresh()` in a `WeakMap` keyed by the `auth` object until it ends. Three requests
   that got a 401 together find it there and wait for the same promise: one login for all three.
6. The body of the 401 is cancelled, `token()` gives `'new'`, the request is signed again (a `Request` object is cloned,
   so its body is read again) and sent once more. What this second request answers is the result, a 401 included:
   there is no loop.

```mermaid
sequenceDiagram
    participant H as Http.signed()
    participant A as Authorizer
    participant T as token() / refresh()
    participant S as hooks → network
    H->>A: send(auth, request, send)
    A->>T: token()
    T-->>A: old
    A->>S: Authorization: Bearer old
    S-->>A: 401
    A->>T: token() still old → refresh() (one for every waiting 401)
    T-->>A: done
    A->>T: token()
    T-->>A: new
    A->>S: Authorization: Bearer new
    S-->>A: 200
    A-->>H: 200
```

| Case | Result |
| --- | --- |
| `token()` returns `null`, `undefined` or `''` | the request goes without `Authorization` |
| a 401 without `refresh` | the 401 is the result: `{ data: null, error }` with `error.status` 401 |
| `refresh()` throws or rejects | `HttpError('The token could not be refreshed after a 401 response')`, status 401, the first response, the error in `cause` |
| the token changed while the request was in flight | the request is sent again with it, `refresh()` is not called |
| the body is a `ReadableStream` | sent once, a 401 is the result |
| `http.sse()` | every connection is signed and renewed the same way (`Http.exchange()` goes through `signed()`) |

## queue

`queue: { limit, rate }` holds back the requests of one client. `limit` is how many may wait for their response at
once; `rate: { count, per }` is how many may start in `per` ms. Others wait in the order they came.

```ts
const api = http.extend({ use: [queue], queue: { limit: 2 } });

await Promise.all(ids.map((id) => api.get(`/users/${id}`))); // two in flight, the rest wait
```

`Queue` is a `Sharing`, like the dedupe and cache plugins, but it does not answer a request itself: it wraps `run`,
the last step before the network, and passes the request on. So a response from the cache or shared by dedupe never
takes a place, whatever the order of `use`.

1. `Queue.share()` takes `queue` out of the options (so `Http.transmit()` sees it handled) and wraps `run`.
2. When the request reaches `run`, `enter()` puts it at the end of `waiting` and calls `pump()`.
3. `pump()` drops the starts older than `rate.per`, then starts waiting requests from the first one while fewer than
   `limit` are active and fewer than `rate.count` started in the window. When only the rate holds the first one back,
   it sets a timer for the moment the oldest start leaves the window.
4. The request runs. With a `rate`, `share()` also gives `run` a `pace()` in its options: the retry plugin calls it
   before every repeated attempt, and it waits until the window has room and counts the start, so a retry never sends
   more requests to the server than the rate allows (an attempt is a request to the server; the place in `limit` stays
   the same).
5. When the response arrives or the request fails, `hold()` gives the place back and calls `pump()` again.
6. A signal that aborts while the request waits takes it out of `waiting`; it rejects with the reason of the signal, as
   `fetch` does, and never takes a place. A retry that waits in `pace()` ends the same way.

A place is held until the response headers arrive, not until the body is read. Retries of one request keep its
place in `limit`, but each of them is a start for `rate`. Each client created with `extend()` has its own queue.

### Groups: `all`, `allSettled`, `any`, `race`

The queue plugin also adds four methods to the client, named like the methods of `Promise`, for a group of requests
sent at once ([ADR 0029](../../adr/en/0029-request-groups.md)). The requests come as an array, and the results as a
tuple, or as an object, and the results under its keys:

```ts
const api = http.extend({ use: [queue] });

const { data, error } = await api.all({ user: api.get<User>('/me'), posts: api.get<Post[]>('/posts') });
if (!error) render(data.user.name, data.posts); // typed by each request

const results = await api.allSettled(ids.map((id) => api.get<User>(`/users/${id}`)), { limit: 4, rate: { count: 10, per: 1000 } });
const { data: config } = await api.any([api.get<Config>(eu), api.get<Config>(us)]); // the first success
```

| Method | Ends | Resolves with | Cancels the rest |
| --- | --- | --- | --- |
| `all` | at the first error, or when every request succeeded | `{ data, error: null }`, the data in the shape of the requests, or `{ data: null, error }` | yes |
| `allSettled` | when every request has ended | the `{ data, error }` of each request, in the shape of the requests | no |
| `any` | at the first success | its result; when every request failed, an `HttpError` with status `0` whose `cause` lists the errors | yes |
| `race` | at the first request that ends | its result, a success or an error | yes |

The options of a group: `limit` and `rate` hold back this group (the `queue` of the client still applies to each
request), `signal` and `timeout` cancel the whole group, `onProgress(done, total)` is
called each time a request ends, until the group has its result. There is no option to keep the rest running: that is
what `allSettled` is for. Nothing is thrown, a failed group resolves with an error.

`Group` starts `limit` workers (one per request without a limit). A worker takes the next request, sends it and takes
another when it ends, so no more than `limit` are in flight and no request waits in a queue. With `rate` each worker
also passes `Queue.hold()` of the group, which keeps the starts within the window. A request of http is sent with
`FluentRequest.dispatch(signal)`, which adds the signal of the group to the one the request already has, so either
cancels it; any other object of the group gets `.signal()`. Once the group has its result, `finish()` aborts that
signal: the requests still in flight end with status `0`, and the workers take no more requests. A request that throws
instead of returning a result, or one cancelled while it waited for the rate, ends as `send()` ends a request
cancelled on its way: an `HttpError` with status `0`, "The request got no response" or "The request timed out".

## paginate

`.paginate()` turns a request into the pages of a list:

```ts
const api = http.extend({ use: [paginate] });

// GitHub, GitLab: Link: <https://api.github.com/repositories/1/issues?page=2>; rel="next"
for await (const { data } of api.get<Issue[]>('/repos/o/r/issues').paginate({ max: 10 })) list.push(...(data ?? []));

// a cursor in the body
const feed = api.get<Feed>('/feed').paginate({ next: (page) => page.after && `/feed?after=${page.after}` });
```

1. `FluentRequest.paginate()` hands `Http.paginate()` a function `page(url?)`: without a URL it returns the request
   itself, with one it returns a copy at that URL (`at()`), with the same method, headers, body and options but without
   the parameters of `.query()`, because the URL of a next page holds its own.
2. `Pager.walk()` awaits the first page and yields its `{ data, error }`.
3. It stops after an error (the error is the last result given), after `max` pages, when there is no next page, or
   when the next URL is one it has already read: a buggy API whose links form a loop ends the walk instead of
   sending requests forever (`Pager` keeps the URLs of the walk in a `Set`).
4. The next URL is `next(data, response)`, or the `rel="next"` link of the `Link` header (`rel` may list several
   relations, `rel="next last"`). A relative URL is resolved against the URL of the page; a response built in memory
   has no URL, so a relative one then goes through the `baseUrl` of the client.
5. Nothing is sent until `for await` asks for the next page: a `break` sends no more requests.

## mock

`mock(routes)` makes a plugin that answers the requests of a client instead of the network:

```ts
import { mock } from '@metapraxis/jext-http/mock';

const api = http.extend({
    baseUrl: 'https://api.example.com',
    use: [
        mock({
            'GET /users': [{ id: 1, name: 'Alice' }], // JSON, status 200
            'GET /users/:id': ({ params }) => ({ id: Number(params.id) }),
            'POST /users': async ({ request }) => Response.json(await request.json(), { status: 201 }),
            'GET https://auth.example.com/me': () => new Response(null, { status: 401 }),
            '/health': 'ok', // any method
        }),
    ],
});
```

- **What is replaced.** Only `fetch`: `Kit.fetch()` gives the one of the mock before the `fetch` option of the client
  and the global `fetch`. Everything else runs as in production: `baseUrl`, headers, auth, hooks, the queue, retries,
  timeouts and the decoders, so a test checks the real client.
- **Routes.** `'METHOD /path'` or `'/path'` for any method; `:name` takes one segment, decoded, into `params`; a route
  with `://` compares the origin too. The query is not compared: read it from `url`. A trailing slash does not matter.
  The first route that matches answers.
- **Answers.** A `Response` is returned as it is; `undefined` gives an empty 204; any other value is sent as JSON with
  status 200. A function gets `{ request, url, params }` and returns one of them, at once or as a promise.
- **No match.** `HttpError('No mock for GET /posts')` with status 0: a test never reaches the network by mistake.
- **In Node.** A relative URL of a client without `baseUrl` is read against `http://localhost`.
- A client keeps one mock (by name, like every plugin): make a new client from `http` for other routes. `mock()` is a
  factory, like `decoder()`, so it is not in `all`.

The lesson [Renew an expired token with the auth plugin](../../examples/54.client.auth.refresh-token/en.md) shows auth
next to fetch, XHR, axios, ky and ofetch.
