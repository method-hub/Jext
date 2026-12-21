# ky → jext-http

| ky | jext-http |
| --- | --- |
| `await ky.get(url).json<User>()` | `const { data, error } = await http.get<User>(url)` |
| `await ky.get(url).text()` | `http.get(url).as('text')` |
| `await ky.get(url).blob()` | `http.get(url).as('blob')` (binary plugin) |
| `ky.post(url, { json: body })` | `http.post(url).body(body)` |
| `ky.post(url, { body: formData })` | `http.post(url).body(formData)` |
| `{ searchParams: { page: 2 } }` | `.query({ page: 2 })` |
| `{ timeout: 5000 }` (default 10 s) | `.timeout(5000)` (no default) |
| `{ retry: { limit: 2 } }` (default 2) | `.retry(2)` (retry plugin, no default) |
| `ky.create({ baseUrl, headers })`, `ky.extend()` | `http.extend({ baseUrl, headers })`, `api.extend()` |
| `hooks.beforeRequest`, `hooks.afterResponse` | `hooks: { beforeRequest, afterResponse }` (hooks plugin) |
| `onDownloadProgress`, `onUploadProgress` | `.onDownloadProgress()`, `.onUploadProgress()` (progress plugin) |
| `HTTPError`, `error.response.status` | `error.status` |
| `await error.response.json()` | `error.data` (already decoded) |
| `throwHttpErrors: false` | the default: errors are returned |
| `{ parseJson }` | `decoder({ name, accepts, read })` (decoder plugin) |

## Differences

- jext hooks run once per request; the retry plugin repeats the attempts inside them.
- ky retries GET twice by default; jext retries nothing until you set `retry`, and then only GET, HEAD, PUT, DELETE
  and OPTIONS.
- A ky `beforeRequest` hook gets a `Request`; a jext hook gets `{ url, init }` and returns a new one or nothing.
