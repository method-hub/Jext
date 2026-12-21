---
name: jext-http-auth
description: "Sign every request with a token and renew it once on 401 with the auth plugin of @metapraxis/jext-http. Use when an API needs a Bearer (or other scheme) token, when porting a refresh-token interceptor from axios, ky or ofetch."
---

# jext-http-auth

## When to use

Every request of a client carries a token, and an expired token is renewed once and the request repeated.

## Install

```ts
import { http } from '@metapraxis/jext-http';
import { auth } from '@metapraxis/jext-http/auth';

const api = http.extend({
    baseUrl: 'https://api.example.com',
    use: [auth],
    auth: {
        token: () => session.token, // asked before every request
        refresh: async () => {
            session.token = await renew(session.refreshToken);
        },
        scheme: 'Bearer', // the default
    },
});
```

## Use

```ts
const { data, error } = await api.get<User>('/me'); // a 401 renews the token once and asks again
```

## Rules

- `token()` may return a string, `null` or `undefined` (no `Authorization` sent), or a promise of one.
- On a 401, `refresh()` runs once for every request that got the 401 at the same time, then each request is sent
  again with the new token. A second 401 is returned as it is.
- A `refresh()` that throws gives `HttpError` status 401 with its error as `cause`.
- Without `refresh`, a 401 is returned as it is.
- A request with its own `Authorization` header is left alone.
- Combine with `jext-http-same-origin` so the token never goes to another origin.
- Without the plugin, an `auth` option gives an `HttpError` naming the plugin.

## Common mistakes

- Putting the token in `headers` of the client: it is read once and goes stale; use `auth.token`.
- Calling the API with this client inside `refresh()`: the refresh request would wait for itself. Use a separate
  client without `auth` for the refresh endpoint.
