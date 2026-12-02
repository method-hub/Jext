# 0015. http: a fast path for plain requests, paid for with 70 bytes of the core

[Русская версия](../ru/0015-request-fast-path.md)

- Status: accepted
- Date: 2026-12-02
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

The Performance tests ([HTTP-NFR-03](../../spec/en/quality/HTTP-NFR-03.md)) compare one request of jext with fetch,
ky, ofetch and axios, `fetch` answering from memory. The first run showed jext slower than ofetch on a small JSON
object: a median of 8.4 µs against 6.9 µs. A CPU profile put jext's own code at about 7% of the time; the rest was
the `Response` of Node, garbage collection and the turns of the microtask queue. Every request went through the hooks
(two `async` steps even without hooks), the retry policy (built with `map()` even without retries), a `Headers`
object (even without headers) and an `async` JSON check. The core was 3962 bytes min + gzip, ofetch 4042.

## Decision

- `Http.deliver()` is not `async`: when `HookRunner.idle()` says the client has no hooks, the request goes to
  `transmit()` at once; otherwise `Http.hook()` runs both steps as before.
- `Delivery.send()` returns the promise of the transport as it is when the request has no timeout and no retries: no
  `RetryPolicy`, no timer, no `attempt()`.
- `JsonParser.parse()` answers `true` or `false` at once; only a response without Content-Type is sniffed, by the new
  `JsonParser.sniff()`. `Root.decode()` awaits an answer only when it is a promise. `TextParser`, `BinaryParser`,
  `BlobParser` and `FormDataParser` return the promise of the body without an `async` wrapper.
- `FluentRequest` builds `Headers` only when the request has headers or a body with a Content-Type, and hands its
  options to `send()` with one spread; `Http.prepare()` merges the headers of a request only when it has any.

## Consequences

- The median of one request, the middle of three runs: a small JSON object 7.22 µs (ofetch 7.04, within the noise of
  about 5%), a JSON array of 412 KB 2195 µs (ofetch 2703), a POST 15.65 µs (ofetch 16.14), a client with a base URL, a
  header and a hook 11.34 µs (ofetch 11.68), a 404 10.07 µs (ofetch 16.96). ky and axios are slower in every
  scenario, up to seventeen times (axios on the 404). The numbers are in the lesson guide (Speed).
- The core grows by 70 bytes, to 4032 bytes (3.94 KB): ten bytes under ofetch. The next feature of the core must
  find its bytes elsewhere or go into a plugin; the Size test fails the build before the core passes ofetch.
- A custom decoder may still answer `parse()` with a promise; the chain awaits it as before.

## Alternatives considered

- Keeping the size margin and the slower path: jext would lose to ofetch on the most common request; rejected.
- `Root.decode()` without `async`, continuing the search after a promise: no gain above the noise, 5 more bytes;
  rejected.
- One regular expression instead of the `includes()` list of `TextParser`: 5 bytes more after gzip, which compresses
  the repeated calls well; rejected.
- Sharing the header reading of `Root` and `Picker` in a static method: its public name is not shortened, the core
  grew; rejected.
