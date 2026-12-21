---
name: jext-http-cache
description: "Keep GET responses in memory with the cache plugin of @metapraxis/jext-http: ttl, stale-while-revalidate, ETag revalidation, invalidation after writes, clearCache(). Use when an app requests the same data repeatedly and a short staleness is acceptable."
---

# jext-http-cache

## When to use

The same GET data is read often (lists, dictionaries, the current user), and it may be up to `ttl` old.

## Install

```ts
import { http } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';

const api = http.extend({ use: [cache], cache: { ttl: 60_000, stale: 300_000, limit: 100 } });
```

## Use

```ts
await api.get('/users'); // from the server, then from memory for a minute
await api.get('/users').cache({ ttl: 5_000 }); // other settings for one request
await api.get('/users').cache(false); // always the server
await api.post('/users').body(user); // a 2xx drops the cached responses of /users
api.clearCache(); // on sign-in and sign-out
```

## Rules

- `ttl`: how long a response is fresh, in ms; `0` by default, so set it. `stale`: how long after `ttl` it is still
  returned at once while a request refreshes it. `limit`: the most responses kept (100), the oldest dropped first.
- Only GET is cached. A successful POST, PUT, PATCH or DELETE drops the cached responses of its path.
- An expired response with `ETag` or `Last-Modified` is revalidated with `If-None-Match` / `If-Modified-Since`; a 304
  keeps it.
- A response with `Cache-Control: no-store` is not stored and deletes an entry.
- The key includes the URL, the headers and `credentials`, `mode`, `cache`, `redirect` of `init`, so two users with
  different tokens do not share entries.
- Each client made with `extend()` keeps its own cache. An aborted signal gives an error even on a cache hit.
- Without the plugin, `.cache()` and `clearCache()` are not on the type, and a `cache` option gives an `HttpError`.

## Common mistakes

- Forgetting `clearCache()` on sign-out: the next user would see stored data of the previous one.
- Setting only `stale` without `ttl`: every response is stale at once and always refreshed.
- Caching data that must be live (balances, stock): use `.cache(false)` for those requests.
