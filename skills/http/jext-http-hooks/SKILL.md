---
name: jext-http-hooks
description: "Run code before every request and after every response with the hooks plugin of @metapraxis/jext-http: beforeRequest and afterResponse. Use for logging, tracing headers, request signing, replacing responses, or porting axios interceptors and ky/ofetch hooks."
---

# jext-http-hooks

## When to use

Something must happen around every request of a client: a header, a log, a trace id, a changed response.

## Install

```ts
import { http, type BeforeRequest, type AfterResponse } from '@metapraxis/jext-http';
import { hooks } from '@metapraxis/jext-http/hooks';

const trace: BeforeRequest = ({ url, init }) => {
    const headers = new Headers(init.headers);
    headers.set('X-Request-Id', crypto.randomUUID());

    return { url, init: { ...init, headers } };
};

const log: AfterResponse = (response, { url }) => {
    console.log(response.status, url);
};

const api = http.extend({ use: [hooks], hooks: { beforeRequest: [trace], afterResponse: [log] } });
```

## Rules

- `beforeRequest({ url, init })` returns a new `{ url, init }` or nothing to keep the request.
- `afterResponse(response, request)` gets the response before it is decoded and returns another `Response` or
  nothing.
- Hooks run in order, each gets what the one before returned. `extend()` appends its hooks after the parent's.
- `beforeRequest` runs once per request, not per retry, and once per connection of `sse()`. `afterResponse` gets
  the last response after retries.
- A hook that throws ends the request with an `HttpError` whose `cause` is the thrown error.
- Without the plugin, a `hooks` option gives an `HttpError` naming the plugin.

## Common mistakes

- Mutating `init.headers` in place: build new `Headers` and return a new object.
- Writing a token-refresh flow in hooks: `jext-http-auth` already does it, with one refresh for parallel 401s.
- Reading the body in `afterResponse` without cloning: return `response.clone()` or a new `Response`.
