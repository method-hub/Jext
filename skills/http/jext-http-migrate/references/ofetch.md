# ofetch → jext-http

| ofetch | jext-http |
| --- | --- |
| `await ofetch<User>(url)` | `const { data, error } = await http.get<User>(url)` |
| `ofetch(url, { method: 'POST', body })` | `http.post(url).body(body)` |
| `{ query: { page: 2 } }` | `.query({ page: 2 })` |
| `{ timeout: 5000 }` | `.timeout(5000)` |
| `{ retry: 2, retryDelay: 500 }` | `.retry({ limit: 2, delay: 500 })` (retry plugin) |
| `{ retryStatusCodes: [503] }` | `.retry({ limit: 2, statuses: [503] })` |
| `{ responseType: 'blob' }` | `.as('blob')` (binary plugin) |
| `{ responseType: 'text' }` | `.as('text')` |
| `ofetch.raw(url)` | `const { data, response } = await http.get(url)` |
| `ofetch.create({ baseURL, headers })` | `http.extend({ baseUrl, headers })` |
| `onRequest`, `onResponse` | `hooks: { beforeRequest, afterResponse }` (hooks plugin) |
| `FetchError`, `error.statusCode`, `error.data` | `error.status`, `error.data` |
| `ignoreResponseError: true` | the default: errors are returned |
| `ofetch(url, { responseType: 'stream' })` | `.as('response')` and read `data.body` |

## Differences

- ofetch retries GET once by default; jext does not retry without the retry plugin and a limit.
- ofetch interceptors can mutate `context.options`; jext `beforeRequest` returns a new `{ url, init }`.
- ofetch has no SSE, NDJSON or upload progress; jext has the `sse`, `ndjson` and `progress` plugins.
