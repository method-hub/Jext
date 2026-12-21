# fetch → jext-http

| fetch | jext-http |
| --- | --- |
| `const response = await fetch(url); if (!response.ok) …; const user = await response.json()` | `const { data: user, error } = await http.get<User>(url)` |
| `fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })` | `http.post(url).body(body)` |
| `` fetch(`${url}?${new URLSearchParams(query)}`) `` | `http.get(url).query(query)` |
| `fetch(url, { signal: AbortSignal.timeout(5000) })` | `http.get(url).timeout(5000)` |
| `fetch(url, { signal })` | `http.get(url).signal(signal)` |
| `fetch(url, { credentials: 'include', cache: 'no-store' })` | `http.get(url).init({ credentials: 'include', cache: 'no-store' })` |
| `await response.blob()` | `.as('blob')` (binary plugin) |
| `new EventSource(url)` | `api.sse(url)` (sse plugin), also POST and headers |
| a `fetch` wrapper with a base URL and headers | `http.extend({ baseUrl, headers })` |
| `fetch(request)` | `http.send(request)` |

## Differences

- `fetch` resolves on a 404 or 500; jext returns them as `error` with the decoded body in `error.data`.
- `fetch` rejects on a network error; jext returns `error.status === 0` with the reason in `error.cause`.
- Keep a custom `fetch` (Next.js, a test double, a tracer) with `http.extend({ fetch })`.
