---
name: jext-http-queue
description: "Limit concurrency and rate of requests and run groups of requests with the queue plugin of @metapraxis/jext-http: queue { limit, rate }, api.all, allSettled, any, race. Use when sending many requests at once, respecting an API rate limit, or replacing Promise.all over requests and p-limit."
---

# jext-http-queue

## When to use

Many requests at once (a batch of ids, uploads) must not flood the server or exceed a rate limit, or a group of
requests must end like `Promise.all`, `allSettled`, `any` or `race` and cancel the rest.

## Install

```ts
import { http } from '@metapraxis/jext-http';
import { queue } from '@metapraxis/jext-http/queue';

const api = http.extend({ use: [queue], queue: { limit: 4, rate: { count: 10, per: 1000 } } });
```

## Use

```ts
await Promise.all(ids.map((id) => api.get(`/users/${id}`))); // 4 at a time, 10 started a second at most

const { data, error } = await api.all({ user: api.get<User>('/me'), posts: api.get<Post[]>('/posts') });
const results = await api.allSettled(ids.map((id) => api.get<User>(`/users/${id}`)), { limit: 2 });
const { data: config } = await api.any([api.get<Config>(eu), api.get<Config>(us)]); // first success
const first = await api.race([api.get<Quote>('/quote/a'), api.get<Quote>('/quote/b')]);
```

Group options: `{ limit?, rate?, signal?, timeout?, onProgress?(done, total) }`.

## Rules

- `queue.limit`: requests in flight at once for the whole client; `queue.rate`: at most `count` started in `per` ms.
- A retry attempt takes a place in the rate too.
- A response from the cache or shared by dedupe takes no place in the queue.
- Groups accept an array (results as a tuple) or an object (results under its keys). Nothing is thrown.
- `all` gives `{ data, error }` with all data or the first error, and cancels the rest. `allSettled` gives each
  `{ data, error }`. `any` gives the first success; when all fail, `HttpError` status 0 lists the errors in `cause`.
  `race` gives the first to end.
- `signal` and `timeout` of a group cancel all its requests.
- Without the plugin, `api.all()` and the others are not on the type, and a `queue` option gives an `HttpError`.

## Common mistakes

- Using `Promise.all([...])` and expecting cancellation of the rest on an error: use `api.all()`.
- Passing already-awaited results to a group: pass the requests (`api.get(...)`), not `await api.get(...)`.
