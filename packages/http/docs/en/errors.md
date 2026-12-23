# Errors

[Русская версия](../ru/errors.md)

`send<T, E>()` returns `Result<T, E>`: `{ data: T, error: null, response: Response }` or
`{ data: null, error: HttpError<E> }`. It never throws, so one `if (error)` handles every failure, and after it
TypeScript (with `strictNullChecks`) knows `data` is `T` and `response` is the 2xx `Response`, for its status and
headers ([ADR 0017](../../adr/en/0017-fetch-options-and-response.md)). On an error the response, when there was one,
is `error.response`.

| What happened | `error.status` | `error.data` | `error.response` | `error.cause` |
| --- | --- | --- | --- | --- |
| 2xx, decoded | no error | | | |
| 4xx, 5xx | the status | the error body decoded by the same chain or by [`errorAs`](formats.md#the-format-of-an-error-body-erroras), `null` if it cannot be decoded | the `Response` | — |
| no response: network, CORS, abort | `0` | `null` | `null` | the rejection of `fetch` (the last one after retries) |
| an attempt took longer than `.timeout()` | `0`, message `The request timed out after N ms` | `null` | `null` | `TimeoutError` |
| an attempt took longer than `.timeout()` while the body was read | the status, message `The request timed out after N ms` | `null` | `Response` | `TimeoutError` |
| the caller's signal timed out (`.signal(AbortSignal.timeout(ms))`) | `0`, message `The request timed out` | `null` | `null` | `TimeoutError` |
| 2xx, but the body cannot be read or decoded (also in the format chosen by `.as()`) | the status | `null` | the `Response` | the error (`SyntaxError`, `TypeError`) |
| `.as()` with a format, a progress listener or `dedupe` whose plugin is not installed (a JavaScript caller; TypeScript does not compile it) | `0`, message `No plugin adds "<feature>": install it with http.extend({ use: [plugin] })` | `null` | `null` | — |
| 2xx, the data does not pass `.schema()`: a `ValidationError` | the status | `null` | the `Response` | — (`issues` and `value` instead) |
| 2xx, `validate()` of the schema throws | the status | `null` | the `Response` | the thrown error |
| a `beforeRequest` hook throws, message `A beforeRequest hook failed` | `0` | `null` | `null` | the error of the hook |
| an `afterResponse` hook throws, message `An afterResponse hook failed` | the status | `null` | the `Response` | the error of the hook |
| a shared request (`.dedupe()`) aborted by this caller's signal | `0` | `null` | `null` | `AbortError` |

`http.sse()` throws the same `HttpError` from its `for await`, because a stream has no result to return: see
[Reconnecting](streams.md#reconnecting) for each case.

```ts
const { data, error } = await http.send<User, { message: string }>('/api/users/42');

if (error) {
    return error.status === 404 ? showNotFound(error.data?.message) : showOffline();
}

render(data.name);
```

`HttpError` extends `Error` with `name` `HttpError`, so it can be thrown or logged as usual. The body of
`error.response` has already been read. `ValidationError` extends `HttpError`, so `if (error)` still catches it,
and `error instanceof ValidationError` tells it apart.

`JSON.stringify(error)` gives `{ name, message, status, url, data }` through `toJSON()`, for logs and error trackers;
a `ValidationError` adds `issues` and `value`. The response and the cause are left out: neither turns into JSON.

`.unwrap()` turns the result into a throw for code that wants one: it returns the data and throws the error
([`unwrap()`](requests.md#unwrap-the-data-or-a-throw)).

`http.sse()` on a client without the sse plugin throws the same `HttpError` instead of returning a stream: it has no
result to put it in ([Plugins](plugins.md#a-feature-without-its-plugin)).
