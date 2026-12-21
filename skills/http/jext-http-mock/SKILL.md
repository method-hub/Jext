---
name: jext-http-mock
description: "Answer requests from routes instead of the network with the mock plugin of @metapraxis/jext-http: mock({ 'GET /users/:id': handler }). Use in unit tests, Storybook and prototypes, or when replacing axios-mock-adapter or fetch spies."
---

# jext-http-mock

## When to use

Tests, stories or a prototype need answers without a server.

## Install

```ts
import { http } from '@metapraxis/jext-http';
import { mock } from '@metapraxis/jext-http/mock';

const api = http.extend({
    baseUrl: 'https://api.example.com',
    use: [
        mock({
            'GET /users/:id': ({ params }) => ({ id: Number(params.id), name: 'Alice' }),
            'POST /users': async ({ request }) => new Response(await request.text(), { status: 201 }),
            '/health': 'ok', // any method
            'GET https://cdn.example.com/config': { theme: 'dark' }, // a full URL
        }),
    ],
});
```

## Use

```ts
const { data } = await api.get<User>('/users/7'); // { id: 7, name: 'Alice' }, nothing sent
```

## Rules

- A route is `'METHOD /path'`, `'/path'` (any method) or a full URL; `:name` segments go to `params`.
- An answer is a `Response` as it is, `undefined` as an empty 204, any other value as JSON with status 200; a
  function `({ request, url, params })` may return one, also as a promise.
- An unmatched request gives an error "No mock for GET /path"; it never falls through to the network.
- The mock wins over the `fetch` option. One mock per client.
- Everything else runs for real: decoding, schema, retry, hooks, cache.
- `all` does not include `mock`: import it on purpose.

## Common mistakes

- Installing `mock` in the production client: make a test client with `api.extend({ use: [mock(routes)] })`.
- Returning `JSON.stringify(value)`: return the value, it becomes JSON.
