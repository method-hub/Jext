---
name: jext-http-dedupe
description: "Share one network request between identical GET and HEAD requests in flight with the dedupe plugin of @metapraxis/jext-http. Use when several components ask for the same resource at the same time (current user, config, feature flags)."
---

# jext-http-dedupe

## When to use

Several parts of the page request the same URL at the same moment, and one network request is enough.

## Install

```ts
import { http } from '@metapraxis/jext-http';
import { dedupe } from '@metapraxis/jext-http/dedupe';

const api = http.extend({ use: [dedupe], dedupe: true }); // every GET and HEAD of the client
```

## Use

```ts
const [a, b] = await Promise.all([api.get('/me'), api.get('/me')]); // one fetch, two results
await http.extend({ use: [dedupe] }).get('/me').dedupe(); // one request only
await api.get('/me').dedupe(false); // this request goes to the network on its own
```

## Rules

- Only GET and HEAD are shared, and only while the first one is in flight: this is not a cache.
- Requests are identical when their URL, headers, credentials, mode, cache, redirect, format, timeout and retry
  settings match.
- Each caller gets its own copy of the result; the first caller's `response` is the real one.
- An aborted `signal` of one caller ends only that caller's request.
- Each client made with `extend()` keeps its own set of requests in flight.
- Without the plugin, `.dedupe()` is not on the type, and a `dedupe` option gives an `HttpError` naming the plugin.

## Common mistakes

- Expecting a second request a second later to be shared: use `jext-http-cache` for that.
- Turning it on for a POST: it does nothing, writes are never shared.
