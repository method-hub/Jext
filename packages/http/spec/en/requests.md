# HTTP-REQ. Requests

[Русская версия](../ru/requests.md)

How a request is built and sent: method helpers, the request object, body, query and headers.

## HTTP-REQ-01

`MUST` · `done`

`http.get/head/delete(url, options?)` return an `HttpRequest`, `http.post/put/patch(url, options?)` a `BodyRequest`.
Only a `BodyRequest` has `body()`: `http.get(url).body()` does not compile.

Proved by:

- [Unit: Http.get.body.forbidden](../../tests/Unit/Http/Http.get.body.forbidden.test.ts)
- [Unit: Http.request.method](../../tests/Unit/Http/Http.request.method.test.ts)
- lesson [01.get.json](../../examples/01.get.json/en.md)
- lesson [10.post.json](../../examples/10.post.json/en.md)

## HTTP-REQ-02

`MUST` · `done`

A request is lazy: nothing is sent until it is awaited, and it is sent only once; awaiting it again gives the same
result.

Proved by:

- [Unit: FluentRequest.then.lazy](../../tests/Unit/Request/FluentRequest/FluentRequest.then.lazy.test.ts)
- [Unit: FluentRequest.reuse](../../tests/Unit/Request/FluentRequest/FluentRequest.reuse.test.ts)

## HTTP-REQ-03

`MUST` · `done`

A request is immutable: every chain method returns a new request, so a prepared request can be reused and shared.

Proved by:

- [Unit: FluentRequest.immutable](../../tests/Unit/Request/FluentRequest/FluentRequest.immutable.test.ts)

## HTTP-REQ-04

`MUST` · `done`

Every chain method has an option of the same name, and both forms build the same request.

Proved by:

- [Unit: Http.get.options](../../tests/Unit/Http/Http.get.options.test.ts)
- [Unit: Http.post.options](../../tests/Unit/Http/Http.post.options.test.ts)
- [Unit: FluentRequest.options](../../tests/Unit/Request/FluentRequest/FluentRequest.options.test.ts)

## HTTP-REQ-05

`MUST` · `done`

`body()` chooses the encoding from the value: `FormData`, `URLSearchParams`, `Blob`, buffers, streams and strings are
sent as they are; any other value is sent as JSON with `Content-Type: application/json`, unless the caller set
Content-Type.

Proved by:

- [Unit: Encoder](../../tests/Unit/Request/Encoder/)
- lesson [10.post.json](../../examples/10.post.json/en.md)
- lesson [11.post.form-data](../../examples/11.post.form-data/en.md)
- lesson [12.post.urlencoded](../../examples/12.post.urlencoded/en.md)
- lesson [13.post.file](../../examples/13.post.file/en.md)

## HTTP-REQ-06

`MUST` · `done`

`query()` encodes values, leaves out `null` and `undefined`, repeats the key for an array and keeps the parameters and
the `#fragment` already in the URL.

Proved by:

- [Unit: QueryString](../../tests/Unit/Request/QueryString/)
- lesson [02.get.query](../../examples/02.get.query/en.md)

## HTTP-REQ-07

`MUST` · `done`

`headers()` adds headers, a header set again replaces the earlier value; `signal()` and `keepalive()` pass to `fetch`.

Proved by:

- [Unit: FluentRequest.headers.merge](../../tests/Unit/Request/FluentRequest/FluentRequest.headers.merge.test.ts)
- [Unit: FluentRequest.signal](../../tests/Unit/Request/FluentRequest/FluentRequest.signal.test.ts)
- lesson [03.get.headers](../../examples/03.get.headers/en.md)

## HTTP-REQ-08

`MUST` · `done`

`http.send(url, init, options?)` stays the low-level call: it takes a URL or a `Request` and the settings of `fetch`; a
`Request` is sent as it is.

Proved by:

- [Unit: Http.send.options](../../tests/Unit/Http/Http.send.options.test.ts)
- [Unit: Http.send.default-options](../../tests/Unit/Http/Http.send.default-options.test.ts)
