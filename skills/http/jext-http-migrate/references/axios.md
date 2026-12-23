# axios → jext-http

| axios | jext-http |
| --- | --- |
| `const { data } = await axios.get<User>(url)` | `const { data, error } = await http.get<User>(url)` |
| `axios.post(url, body)` | `http.post(url).body(body)` |
| `axios.delete(url, { data })` | `http.delete(url).body(data)` |
| `axios.get(url, { params: { page: 2 } })` | `http.get(url).query({ page: 2 })` |
| `axios.get(url, { headers })` | `http.get(url).headers(headers)` |
| `axios.get(url, { timeout: 5000 })` | `http.get(url).timeout(5000)` |
| `axios.get(url, { signal })` | `http.get(url).signal(signal)` |
| `axios.get(url, { withCredentials: true })` | `http.get(url).init({ credentials: 'include' })` |
| `axios.get(url, { responseType: 'blob' })` | `http.get(url).as('blob')` (binary plugin) |
| `axios.get(url, { responseType: 'text' })` | `http.get(url).as('text')` |
| `axios.create({ baseURL, headers, timeout })` | `http.extend({ baseUrl, headers, timeout })` |
| `instance.interceptors.request.use(fn)` | `hooks: { beforeRequest: [fn] }` (hooks plugin) |
| `instance.interceptors.response.use(ok, fail)` | `hooks: { afterResponse: [fn] }` (hooks plugin) |
| refresh-token interceptor | `auth: { token, refresh }` (auth plugin) |
| `onUploadProgress`, `onDownloadProgress` | `.onUploadProgress()`, `.onDownloadProgress()` (progress plugin) |
| `axios.isAxiosError(e) && e.response?.status` | `error.status` |
| `e.response.data` | `error.data` |
| `validateStatus` | not needed: a non-2xx is always `error` |
| `axios-retry` | `retry` plugin: `.retry(2)` or `retry: 2` |

## Error handling, before and after

```ts
// axios
try {
    const { data } = await api.get<User>(`/users/${id}`);
    return data;
} catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
}

// jext-http
const { data, error } = await api.get<User>(`/users/${id}`);

if (error?.status === 404) {
    return null;
}

return error ? Promise.reject(error) : data;
```

## An interceptor that adds a token

```ts
// axios
api.interceptors.request.use((config) => {
    config.headers.Authorization = `Bearer ${session.token}`;
    return config;
});

// jext-http (auth plugin)
const api = http.extend({ baseUrl, use: [auth], auth: { token: () => session.token, refresh: renew } });
```
