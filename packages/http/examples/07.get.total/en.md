# Read a header of a successful response

[Русская версия](ru.md)

`GET /users?limit=2` answers with the first two users and tells the size of the whole list in the header
`X-Total-Count: 4`, the usual way to build a pager. Every tab returns the names on the page and the total.

<!-- @variants -->

## What differs

- **jext** returns the `Response` next to the data: `{ data, error, response }`. After `if (error)` TypeScript knows
  that `response` is there, and its body is already read into `data`.
- **fetch** gives the `Response` first; the body is a second `await`.
- **XMLHttpRequest** reads a header with `getResponseHeader()`.
- **axios** puts the headers into `response.headers` with lowercase names: `headers['x-total-count']`.
- **ky** gives the `Response` when the request itself is awaited instead of `.json()`, and the body is read from it.
- **ofetch** returns only the body; `ofetch.raw()` returns the `Response` with the parsed body in `_data`.
- In a browser a header of another origin is readable only when the server lists it in
  `Access-Control-Expose-Headers`; the lesson server exposes every header.
