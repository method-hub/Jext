# 0029. http: groups of requests, `all`, `allSettled`, `any` and `race`

[Русская версия](../ru/0029-request-groups.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

An app that loads several resources at once writes the same code with every client: `Promise.all` over the requests, a
pool or `p-limit` to keep a few in flight, an `AbortController` to cancel the rest after an error, and a check of each
result. With jext a request never rejects, so `Promise.all` never stops at an error either. The queue plugin
([0027](0027-auth-queue-paginate-mock-plugins.md)) limits every request of a client, not one group. Dan asked for
methods named like those of `Promise`, taking an array or an object, with `limit`, `rate`, `signal`, `timeout` and
`onProgress`, and the rest cancelled by default, without an option to keep it running: that is `allSettled`.

## Decision

- The queue plugin adds `api.all()`, `api.allSettled()`, `api.any()` and `api.race()` (interface `Grouping`, on a
  client whose features have `'queue'`) and a part of `Extension`, `group(mode, requests, options)`, which `Http` reaches
  with `Kit.part('group', 'queue')`. Without the plugin the methods throw `Kit.missing('queue')`, like `http.sse()`.
- A group takes the request objects, not sent yet (`Grouped`: a `PromiseLike<Result>` with `.signal()`), as an array
  (results as a tuple) or an object (results under its keys); the types map each request to its data or result.
- `all` resolves with `Outcome`: `{ data, error: null }` or `{ data: null, error }`, the first error. `allSettled` with
  the `Result` of each request, `any` with the first success or an `HttpError` (status `0`, `cause` the list of errors),
  `race` with the first result. Nothing is thrown.
- `Group` gives each request the signal of the group (its own `AbortController`, the `signal` and the `timeout` of the
  options) and aborts it when the group has its result. `limit` and `rate` go to a `Queue` of the group, whose `hold()`
  becomes public and generic.
- `.signal()` of a request adds the new signal to the one it has (`AbortSignal.any`) instead of replacing it, so the
  group cancels a request without losing the signal of the caller.

## Consequences

- The core grows from 3478 to 3598 bytes (the four methods of `Http`, `.signal()` combining); the queue plugin from
  0.37 to 0.81 KB; the core with every plugin is 10949 bytes, over its budget of 10240 (HTTP-NFR-01), decided next.
- `.signal(a).signal(b)` used to send `b` alone; now either aborts the request.
- Lesson 65 shows a group with a limit next to the other tools.

## Alternatives considered

- A separate plugin: one more import for a feature that shares `Queue` with the queue plugin.
- Groups on `http` without a plugin: every app would pay for them in the core.
- A `cancel: false` option: two names for one behaviour, since `allSettled` already keeps every request running.
- Throwing from `all` like `Promise.all`: every other request of the package returns `{ data, error }`.
