---
name: jext-http-retry
description: "Repeat failed requests in @metapraxis/jext-http with the retry plugin: backoff, Retry-After, which methods and statuses repeat. Use when a request should survive a 503, 429, 502 or a dropped connection, or when porting retries from ky, ofetch or axios-retry."
---

# jext-http-retry

## When to use

A request may fail for a moment: a 503 during a deploy, a 429 from a rate limit, a dropped connection on a phone.

## Install

```ts
import { http } from '@metapraxis/jext-http';
import { retry } from '@metapraxis/jext-http/retry';

const api = http.extend({ use: [retry], retry: 2 }); // every request of the client: up to 2 repeats
```

## Use

```ts
await api.get('/users').retry(3); // this request: up to 3 repeats
await api.get('/users').retry({ limit: 3, statuses: [503], delay: 1000 }); // only 503, 1 s, 2 s, 4 s
await api.get('/users').retry(0); // turn off the client's retries for one request
await api.get('/users').timeout(5000).retry(2); // 5 s for each attempt
```

`retry` is a number (the limit) or `{ limit, methods?, statuses?, delay? }`.

## Rules

- Repeats a network error or the statuses 408, 429, 500, 502, 503, 504.
- Repeats only GET, HEAD, PUT, DELETE and OPTIONS. POST and PATCH are not idempotent and are never repeated unless
  `methods` names them.
- The wait starts at 300 ms (or `delay`) and doubles each time. A `Retry-After` header replaces it; a `Retry-After`
  above 60 s is not waited for: the 503 comes back at once.
- Each attempt gets the full timeout again.
- Never repeats a timeout, an abort or a request whose body is a `ReadableStream`.
- Hooks run once around all attempts; `afterResponse` sees the last response.
- Without the plugin, `.retry()` is not on the type, and a `retry` option gives `HttpError('No plugin adds "retry"…')`.

## Common mistakes

- Adding `methods: ['POST']` to repeat a payment or an order: a repeat may create a duplicate. Use an idempotency key
  on the server first.
- Expecting a timeout to be retried: it is not, raise the timeout instead.
- Wrapping the request in a loop by hand: the plugin already handles `Retry-After` and the abort signal.
