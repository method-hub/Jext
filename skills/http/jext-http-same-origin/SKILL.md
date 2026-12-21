---
name: jext-http-same-origin
description: "Block requests to other origins with the same-origin plugin of @metapraxis/jext-http, so a client's token never leaves its API. Use when a client with baseUrl and credentials may receive absolute URLs from data (Link headers, pagination, user input)."
---

# jext-http-same-origin

## When to use

A client sends a token or cookies to one API, and a URL from data could point somewhere else.

## Install

```ts
import { http } from '@metapraxis/jext-http';
import { sameOrigin } from '@metapraxis/jext-http/same-origin';

const api = http.extend({ use: [sameOrigin], baseUrl: 'https://api.example.com', sameOrigin: true });
```

## Use

```ts
await api.get('/users'); // https://api.example.com/users
const { error } = await api.get('https://evil.example.com/collect'); // HttpError status 0, nothing sent
```

## Rules

- Works with `baseUrl`: a relative URL is always allowed, an absolute URL must have the origin of `baseUrl`.
- A refused request is never sent; the result is `HttpError` with status `0`.
- The import name is `sameOrigin`, the path is `same-origin`.
- Without the plugin, `sameOrigin: true` gives an `HttpError` naming the plugin.

## Common mistakes

- Turning it on without `baseUrl`: there is no origin to compare with.
- Making a second client for a CDN with the same token: give that client no `auth` and no token header instead.
