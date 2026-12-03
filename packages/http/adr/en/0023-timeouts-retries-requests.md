# 0023. http: a timeout while the body is read, retries of `Request` objects and waits a timer cannot hold

[Русская версия](../ru/0023-timeouts-retries-requests.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

The Codex review found three places where the contract of HTTP-REL-01 and HTTP-REL-02 broke:

- D02: the timeout of an attempt goes on while the body is read, but a timeout there gave
  `The response body could not be decoded`, as if the body were broken.
- A05: a retry of a `Request` object with a body failed: the first attempt had read the body.
- D03: `Retry-After: 2147484` (or a date far ahead) is longer than a timer holds; Node fires such a timer after 1 ms,
  so the request was repeated at once. `retry:` of an event stream had the same problem.

Dan decided: the timeout keeps working until the body is read and says so in the message, with the status and the
response kept; a `Request` is cloned before each attempt, and the cost for a streamed body is documented.

## Decision

- `Http.timedOut()` gives the message of a timeout for both phases. While the body is read the error is
  `The request timed out after N ms` with the status of the response, the response and the `TimeoutError` in `cause`.
- `Delivery` sends `request.clone()` on every attempt. The original keeps a copy of the body until the last attempt.
- `RetryPolicy` does not repeat an attempt whose wait is longer than 2^31 − 1 ms; the response or the error of the
  attempt is the result. `Reconnection` does not reconnect a stream whose wait is that long: the drop throws.

## Consequences

- HTTP-REL-01, HTTP-REL-02 and HTTP-STR-03 say this; `reliability.md`, `errors.md` and `streams.md` show it.
- The core grows by about 50 bytes (3903 → 3960, ofetch 4042), most of it the message of a timeout on the body.
- A large body from a `ReadableStream` sent with retries is held in memory until the last attempt.

## Alternatives considered

- Status `0` for a timeout on the body: the server did answer, and the status and headers help to debug it.
- Clone only when retries are on: a few more bytes for a case (timeout without retries) where the copy is freed after
  the only attempt anyway.
- Cap the wait at the longest timer: it would repeat after 24.8 days, which no caller waits for.
