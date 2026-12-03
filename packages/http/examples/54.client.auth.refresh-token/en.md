# Renew an expired token with the auth plugin

[Русская версия](ru.md)

The same task as [Renew an expired token](../52.client.hooks.refresh-token/en.md), solved with the auth plugin
instead of hooks. The client starts with an expired token. On a 401 it logs in again through `POST /login`, keeps the
new token and repeats the request. Every tab returns the name from `GET /me`.

<!-- @variants -->

## What differs

- **jext** gives the auth plugin two functions: `token()` returns the current token, `refresh()` gets a new one. The
  plugin signs every request with `Authorization: Bearer <token>`, calls `refresh()` on a 401 and repeats the request
  once. Requests that get a 401 at the same time wait for one `refresh()` together, so the server sees one login. The
  plugin is installed with `http.extend({ use: [auth] })`.
- **axios** signs the request in a request interceptor and renews the token in a response interceptor; a `retried`
  flag on the config stops an endless loop. As written here, parallel 401s would each start their own login.
- **ky** repeats the request from `afterResponse` by returning `ky.retry({ request })` with the new header.
- **ofetch** retries a 401 with `retry: 1` and `retryStatusCodes: [401]`; `onResponseError` renews the token before the
  retry and `onRequest` signs it.
- **fetch** and **XMLHttpRequest** check the status in `api()` and send the request again themselves.
