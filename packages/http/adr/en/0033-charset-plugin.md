# 0033. Charsets other than UTF-8: the charset plugin and the `recode` extension point

[Русская версия](../ru/0033-charset-plugin.md)

- Status: accepted
- Date: 2026-12-21
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude Opus 5.5 (Claude Code)

## Context

The core reads every text body as UTF-8: `Response.text()` and `JsonParser` know no other charset, whatever
`Content-Type` says. The scenario tests (issue #100, the `Hostile` scenario) showed that a legacy server answering
`text/plain; charset=windows-1251` gives `'\uFFFD'` for every Cyrillic letter, in JSON, text, XML and CSV alike. Most
apps never meet such a server, so the core should not pay for it (HTTP-NFR-01): the owner decided that decoding other
charsets is a plugin and the core stays UTF-8.

A plugin could not do it with the parts the core had: a decoder of a plugin (`parsers`) owns only its own formats, so a
`windows-1251` decoder would have to repeat JSON, XML, CSV and every `decoder()` of the app.

## Decision

- A new part of `Extension`, `recode(response, format?) => Promise<Response>`. `Kit.decode()` and `Kit.pick()` hand the
  response to it before `Root` or `Picker` see it; `.as('response')` skips it. Without a plugin that fills it nothing
  is awaited, so a request costs the same microtask turns as before.
- The plugin `charset` (`@metapraxis/jext-http/charset`, in `all`) fills it: a body whose `Content-Type` names a charset
  other than UTF-8 is read with `TextDecoder(charset)` and passed on as `new Response(text)` with the status, the
  headers, `charset=utf-8` and without `Content-Length`. Every decoder of the chain and of `.as()`, and the body of an
  error, get the right characters with no change of their own.
- Bytes stay bytes: a response without a body, an attachment (`Content-Disposition: attachment`), `.as('blob')` and
  `.as('arrayBuffer')` are passed on as they came.
- A charset unknown to `TextDecoder` throws a `RangeError`; the client returns it as `cause` of
  `HttpError('The response body could not be decoded')`, like any decoder that fails.
- Streams (`http.sse()`, `http.ndjson()`) stay UTF-8: they do not go through `Kit.decode()`, and the SSE standard
  allows only UTF-8.

## Consequences

- The core grows from 3.71 to 3.75 KB (budget 4 KB); the plugin adds 0.24 KB; the core with every plugin is 11.39 KB
  (budget 12 KB).
- The new response loses `url` and `redirected` of the original, but only the decoders see it: the result and
  `HttpError.response` keep the original response.
- HTTP-FMT-11 states the behaviour; the `Hostile` scenario installs the plugin.
- `@metapraxis/jext/charset` (the aggregator) needs a one-line re-export in a pull request of the `jext` scope.

## Alternatives considered

- **Charsets in the core**: `TextDecoder(charset)` in `TextParser` and `JsonParser`. Every app pays the bytes and a
  regular expression on every response for a server most never meet; the owner chose a plugin.
- **A decoder per format in the plugin**: repeats JSON, XML, CSV and cannot reach the `decoder()` formats of the app.
- **`decoder()` by the app**: one format at a time, and the body of an error is still decoded by the chain as UTF-8.
