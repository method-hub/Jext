# 0018. http: the cache plugin and a chain of sharings

[Русская версия](../ru/0018-cache-plugin.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

ky 2.2.0, ofetch 1.5.1 and axios 1.22.0 keep no response: an app that does not want to ask the server again writes a
`Map` with times by hand, without revalidation and without dropping what a POST changed. The dedupe plugin already
stood between a client and the network (`Sharing`, `Inflight`), but `Kit` took the sharing of one plugin only and `Http`
called it only with `dedupe` on, so a second plugin of that kind had no place. The core was 4030 bytes min + gzip,
ofetch 4042.

## Decision

- A plugin `cache` (`@metapraxis/jext-http/cache`) with the class `Store`, a `Sharing`. The option
  `cache: { ttl, stale, limit } | false` on a client or on a request (`Installed<'cache', F, …>`), no chain method.
- A GET with a string URL and `cache` is answered from memory while the stored response is younger than `ttl`; for
  `stale` more ms the stored response is returned at once and a request refreshes it in the background
  (stale-while-revalidate); after that the request waits for the server with `If-None-Match` and `If-Modified-Since`
  of the stored response, and a `304` returns the stored body. Only a `200` without `Cache-Control: no-store` is stored,
  at most `limit` responses (100), the oldest dropped first. A POST, PUT, PATCH or DELETE that succeeds drops the
  responses of its path, of the paths above it and below it. The requests that refresh one key are shared.
- `Extension.share` takes the sharing of the plugins installed before (`next`), and `Kit.share()` chains them, the last
  installed in front. `Http.transmit()` hands every request to the sharing when one is installed. A sharing passes a
  request on with its own option off (`dedupe: false`, no `cache`), and `run` of `Http` fails with
  `Kit.missing()` when an option is still on: no plugin handled it.
- `Http.send()` merges the options of the client and of the request with one spread, so a plugin reads its own option
  of the client without code in the core.

## Consequences

- The core grows by 4 bytes, to 4034 (3.94 KB): 8 bytes under ofetch. The spread in `send()` paid for the chain and
  for the check of `cache`. The plugin is 1.02 KB, `Inflight` included; dedupe is 0.40 KB, 0.06 more, for `next`.
- `.dedupe()` with dedupe and cache installed works in either order of `use`. `Inflight.share()` now checks `dedupe`
  itself.
- A request with `retry: undefined` or `timeout: undefined` passed explicitly turns off the value of the client: a
  spread copies an `undefined`.
- Every client made by `extend()` has its own store, like its own `Inflight`.
- In a browser the HTTP cache of the browser still works under the plugin: `cache` saves the request and the decoding,
  the browser cache saves the network.
- A new lesson, `64.cache.ttl`, keeps a response for a minute with all six tools.

## Alternatives considered

- `.cache()` as a method of the chain: 10 more bytes in `FluentRequest`, over the size of ofetch; rejected, the option
  on a request does the same.
- A chain of sharings built from the order of `use` without `next` (each sharing knows the others): a sharing would
  depend on the plugins next to it; rejected.
- The cache inside dedupe, one plugin: an app that wants only to join requests would pay for the cache; rejected.
- Responses kept as `Response.clone()`: a clone tees the body and keeps a stream open; the body is read once into an
  `ArrayBuffer` and every caller gets a new `Response`.
