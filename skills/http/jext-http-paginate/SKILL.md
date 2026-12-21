---
name: jext-http-paginate
description: "Walk paginated APIs with for await using the paginate plugin of @metapraxis/jext-http: Link rel=next by default, a custom next() for cursors and page numbers, max pages. Use when reading all pages of a list endpoint."
---

# jext-http-paginate

## When to use

A list endpoint returns pages, and the app reads several or all of them.

## Install

```ts
import { http } from '@metapraxis/jext-http';
import { paginate } from '@metapraxis/jext-http/paginate';

const api = http.extend({ use: [paginate] });
```

## Use

```ts
for await (const { data: users, error } of api.get<User[]>('/users').paginate({ max: 10 })) {
    if (error) break;
    table.add(users);
}

// a cursor in the body
const pages = api.get<Page>('/feed').paginate({ next: (page) => page.next && `/feed?after=${page.next}` });

// a page number
const numbered = api.get<User[]>('/users').query({ page: 1 }).paginate({
    next: (users, response) => (users.length ? nextPageUrl(response.url) : null),
});
```

`next(data, response)` returns the URL of the next page, or `null` / `undefined` to stop. Default: the
`rel="next"` link of the `Link` header.

## Rules

- Each page is `{ data, error }`; the walk stops after the first error, after `max` pages, when `next` returns
  nothing, or at the first URL it has already read (a loop guard).
- Every page is a full request: headers, timeout, retry and hooks of the chain apply to each one.
- `break` out of the loop stops the walk; no further page is requested.
- Without the plugin, `.paginate()` is not on the type; in JavaScript it gives an `HttpError` naming the plugin.

## Common mistakes

- Using `await` on `.paginate()`: it is an async iterable, consume it with `for await`.
- Returning the same URL from `next`: the walk stops at once, it does not repeat a page.
