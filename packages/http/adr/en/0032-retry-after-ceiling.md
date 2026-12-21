# 0032. http: a Retry-After longer than 60 seconds is not waited for

[Русская версия](../ru/0032-retry-after-ceiling.md)

- Status: accepted
- Date: 2026-12-21
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude Opus 5.5 (Claude Code)

## Context

The retry plugin waits as long as `Retry-After` says and skips the repeat only when the wait is longer than a timer
holds, about 24.8 days ([0023](0023-timeouts-retries-requests.md)). The scenario test `Network/RetryAfter` (issue #100)
showed what that means: a misconfigured proxy that answers 503 with `Retry-After: 86400` makes a request sleep for a
day. Nothing in the app sees why: the page or the job just hangs. No caller of an HTTP client waits that long for one
request.

## Decision

A `Retry-After` longer than 60 seconds (in seconds or as an HTTP date) is not waited for: the attempt is not
repeated, and its response (the 503 or 429 with its headers) is the result at once. 60 seconds and less are waited
for as before. The backoff of the plugin keeps the old guard: a wait longer than a timer holds is not repeated.

## Consequences

- HTTP-REL-02 says so; the unit tests of `RetryPolicy` for `Retry-After` and a feature test with a day prove it.
- An app that really wants to wait longer reads `error.response.headers.get('Retry-After')` and schedules the repeat
  itself, for example in a job queue.
- The retry plugin grows by about 20 bytes (min + gzip).

## Alternatives considered

- An option `retry: { maxWait }`: more API for a case nobody asked for; a fixed ceiling can become an option later.
- Wait up to 60 seconds and then repeat anyway: the server asked for more, so the repeat would most likely fail again.
