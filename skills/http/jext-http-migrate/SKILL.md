---
name: jext-http-migrate
description: "Move HTTP code from axios, ky, ofetch or plain fetch to @metapraxis/jext-http. Use when replacing another HTTP client with jext-http, porting interceptors, instances, retries, timeouts or error handling, or reviewing a migration diff."
---

# jext-http-migrate

## How to migrate

1. Find the clients: `axios.create`, `ky.create` / `ky.extend`, `ofetch.create`, wrappers around `fetch`.
2. Make one jext client per API with `http.extend({ baseUrl, headers, timeout, use: [...] })`. Pick plugins by what
   the old code used (table below); do not install `all` by default.
3. Port each call site. The biggest change: errors are returned, not thrown. Replace `try/catch` around requests with
   a check of `error`, or add `.unwrap()` where the caller relies on a throw (React Query, route loaders).
4. Port interceptors to the `hooks` plugin, or to `auth` when they only add a token and renew it on 401.
5. Run the tests of the app; then remove the old dependency.

Open the reference for the source client: [axios](references/axios.md), [ky](references/ky.md),
[ofetch](references/ofetch.md), [fetch](references/fetch.md).

## Features that need a plugin

| Old feature | jext plugin | Skill |
| --- | --- | --- |
| Retries (`retry` in ky and ofetch, axios-retry) | `retry` | `jext-http-retry` |
| Interceptors, `hooks`, `onRequest` / `onResponse` | `hooks` | `jext-http-hooks` |
| Token refresh on 401 | `auth` | `jext-http-auth` |
| `onUploadProgress`, `onDownloadProgress` | `progress` | `jext-http-progress` |
| `responseType: 'blob' / 'arraybuffer'` | `binary` | `jext-http-binary` |
| `responseType: 'document'`, XML | `html`, `xml` | `jext-http-html`, `jext-http-xml` |
| Concurrency limits (p-limit, axios-rate-limit) | `queue` | `jext-http-queue` |
| Response schema checks (Zod `parse` after the call) | `schema` | `jext-http-schema` |
| axios-mock-adapter, msw for unit tests | `mock` | `jext-http-mock` |

## Behaviour that differs

- Nothing throws: `{ data, error, response }`. `error.status` is `0` when no response came.
- No retries by default. ky (2 retries) and ofetch (1 retry for GET) retry by default; add the `retry` plugin and
  `retry: 2` on the client to keep that.
- `timeout` is per attempt. axios has no timeout by default; ky has 10 s; jext has none until you set it.
- The body is decoded by Content-Type, so `.json()` is not needed. Choose a format with `.as()` when the server lies.
- Query arrays repeat the key (`tags=a&tags=b`), not `tags[]=a`. Serialize the query yourself if the API needs brackets.
- An object body is sent as JSON; `FormData`, `URLSearchParams`, `Blob` and strings are sent as they are.
- A header set to `undefined` on a request removes the client's header.

## Common mistakes

- Leaving a `try/catch` that never catches HTTP errors any more: errors now sit in `error`.
- Translating `axios.create({ baseURL })` to `baseURL`: the option is `baseUrl`.
- Calling `.retry()` or `api.sse()` without installing the plugin: TypeScript reports it, JavaScript gets an
  `HttpError` that names the plugin.
