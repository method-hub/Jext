# HTTP-REL-09. Requests with other credentials never share a response

[Русская версия](../../ru/reliability/HTTP-REL-09.md)

`MUST` · `done`

The key that dedupe and the cache use holds the method, the URL, the headers and the settings of `fetch` that change the
response: `credentials`, `mode`, `cache` and `redirect`. A request with cookies and one without them, or two requests
that differ in one of these settings, never get one shared or stored response.

Proved by:

- [Unit: Inflight.key.settings](../../../tests/Unit/Delivery/Inflight/Inflight.key.settings.test.ts)
- [Feature: Http.dedupe.credentials](../../../tests/Feature/Http/Http.dedupe.credentials.test.ts),
  [Http.cache.credentials](../../../tests/Feature/Http/Http.cache.credentials.test.ts)
