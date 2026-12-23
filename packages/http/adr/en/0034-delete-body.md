# 0034. `delete()` accepts a body

[Русская версия](../ru/0034-delete-body.md)

- Status: accepted
- Date: 2026-12-23
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude Sonnet 5.6 (Claude Code)

## Context

`http.delete()` returned `HttpRequest`, which has no `body()`, and took `RequestOptions`, which has no `body`. Some
APIs want a body on DELETE, for example deleting an account with a password in JSON. A migrated app had to fall back
to `send()` (issue #148). `fetch` sends a body with DELETE, and axios, ky and ofetch accept one.

## Decision

- `delete()` returns `BodyRequest` and takes `BodyRequestOptions`, like `post`, `put` and `patch`: `.body()`, the
  option `body` and, with the progress plugin, `onUploadProgress`.
- The body is encoded as for the other methods (`Encoder`): an object goes as JSON with its Content-Type.
- Retries, dedupe and the cache treat DELETE as before: it is repeated by default, never shared, and a 2xx drops the
  cached responses of its path. A `ReadableStream` body is still sent once.

## Consequences

- `send()` is no longer needed for a DELETE with a body.
- A public return type changes. `BodyRequest` has every method of `HttpRequest`, and `BodyRequestOptions` only adds
  optional fields, so calls written before keep compiling; a `// @ts-expect-error` on `delete().body()` no longer does.
- Only types change: the request object is the same class at runtime, so the size of the package stays the same.
- Some servers and proxies ignore or reject a body on DELETE, and RFC 9110 gives it no general meaning. The caller
  decides whether the server expects one.

## Alternatives considered

- **Keep `send()` for it**: loses the chain, the automatic JSON encoding and the plugin methods.
- **`body` only in the options object**: the chain and the options object would no longer have the same names.
