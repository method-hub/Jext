# 0034. http: `errorAs` picks the decoder of an error body

[Русская версия](../ru/0034-error-body-format.md)

- Status: proposed
- Date: 2026-12-23
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude Opus 5.6 (Claude Code)

## Context

`.as()` changes only the decoding of a 2xx response; an error body is always detected by Content-Type
([0006](0006-format-and-schema.md)). An API that sends its JSON errors as `text/plain`, or without a type that says
JSON, gives a string in `error.data` (issue #147). `.as('json')` does not help, and the caller has to parse
`error.data` by hand at every call.

## Decision

The error body gets its own format, `errorAs`, separate from `.as()`:

- on a client: `http.extend({ errorAs: 'json' })`, for every request and for the refused streams of `http.sse()` and
  `http.ndjson()`;
- on a request: `.errorAs('json')` or `{ errorAs: 'json' }`, which wins over the client.

It takes the same names as `.as()` and goes through the same `Kit.pick()`. The type of `error.data` follows the format;
`json`, `ndjson` and `xml` keep the error type `E` of the request. A body the format cannot read gives
`error.data: null`, as an undecodable error body did before: the status is what the caller needs, and it must not be
lost. `.as()` and requests without `errorAs` work as before.

## Consequences

- One line on the client fixes an API with mislabelled errors, without a change at each call.
- With `errorAs: 'json'` a plain-text or HTML error (a page of a proxy) gives `null`, not the text. The body has been
  read by then, so an app that needs both leaves `errorAs` out.
- From JavaScript, a format whose plugin is not installed also gives `error.data: null`; in TypeScript it does not
  compile.
- The core grows by 25 bytes (min + gzip) and stays within its 4 KB budget.

## Alternatives considered

- `.as('json', { error: 'json' })`: sets the format of the error only together with that of the data, and does not
  match the rule that an option is named like its chain method.
- `.as()` for both bodies: breaks an API that answers with CSV and reports errors in JSON.
- Try JSON on every `text/plain` error: guesses, and changes `error.data` for the apps that read it as a string.
