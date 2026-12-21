# 0031. http: 241 bytes of the core for the speed of groups and of JSON without Content-Type

[Русская версия](../ru/0031-speed-for-core-bytes.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code), the change by Codex (OpenAI)

## Context

The performance run of 2026-12-03 (HTTP-NFR-03) left jext about 15% behind ofetch in two cases: eight requests of
`api.all(requests, { limit: 4 })` and a JSON body without `Content-Type`. Pull request #72 closed both gaps and made the
core 241 bytes larger (3598 → 3839 of 4096). The repository rule says that speed bought with size is a decision.

Measured on one machine, Node 24, `fetch` answering from memory, median µs, before → after (ofetch):

| Case | jext before | jext after | ofetch |
| --- | ---: | ---: | ---: |
| `api.all`, eight requests, four at a time | 70 | 58–64 | 60–63 |
| JSON without `Content-Type` | 58 | 49–50 | 51–54 |
| A small JSON object (`http.get`) | 7.4–8.0 | 7.7–8.5 | 7.0–7.6 |

## Decision

Keep the change. What the bytes buy:

- **JSON read once, +145 bytes.** When JSON is the last decoder that may take a body without `Content-Type`
  (`Decoder.requiresContentType` rules out the text decoder), `Root` hands the body to `JsonParser.readUntyped()`: one
  `arrayBuffer()`, `JSON.parse`, the same bytes as an `ArrayBuffer` when they are not JSON, `null` for an empty body.
  No `response.clone()`. A later decoder that may take the body (a plugin, `decoder()`) keeps the trial on a copy.
- **A lighter request path, +96 bytes.** `send()` merges the options of a client only when it has a delivery option
  (`timeout`, `retry`, `cache`, `dedupe`, `queue`), `extend()` and `prepare()` build `Headers` only when there are
  headers, a request without retry skips the wrapped transport. Without it the group case measured 69 µs instead
  of 58–64; a single request shows no difference beyond the noise.
- The queue plugin (+85 bytes) runs a group with `limit` as that many workers that take the next request when one
  ends; only `rate` goes through `Queue`.

## Consequences

- The core has 257 bytes of its budget left; the next feature of the core is weighed against a plugin first.
- A new field of `DeliveryOptions` must be added to the list in the constructor of `Http`, or a client drops it:
  `tests/Unit/Http/Http.extend.delivery.types.test.ts` fails the type check until it is.
- HTTP-NFR-01 and the size texts give the new numbers; HTTP-NFR-03 the new timings.

## Alternatives considered

- Keeping only the read once (+145 bytes): the group case loses about 10%.
- Reverting both: back to about 15% behind ofetch in the two cases for 241 bytes that no app notices on the network.
