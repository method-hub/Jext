# 0021. http: the same-origin plugin keeps requests on the origin of `baseUrl`

[Русская версия](../ru/0021-same-origin-plugin.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

An absolute URL skips `baseUrl` but still gets the headers, the `init` and the hooks of the client, as in ky and axios
(Codex review, R01). When the URL comes from outside, the token of the client can reach a foreign server: axios fixed
this in 1.8.2 (CVE-2025-27152) with `allowAbsoluteUrls`, `true` by default. Dan decided to offer an option now, off by
default, that refuses an absolute URL to another origin but allows one to the own origin. In the core the option costs
about 120 bytes min + gzip of a margin of 196 bytes under ofetch, which the next bug fixes of the core need.

## Decision

- A plugin `same-origin` (`@metapraxis/jext-http/same-origin`, export `sameOrigin`, feature `'sameOrigin'`) adds the
  option `sameOrigin?: Installed<'sameOrigin', F, boolean>` of `ClientOptions`.
- A new part of `Extension`, `guard(base, url)`, and `Kit.guard()` to reach it: `Http.prepare()` calls it when
  `sameOrigin` is on, with the URL after `baseUrl` (or the URL of a `Request` object), before the hooks. Without the
  plugin `Kit.missing('sameOrigin')` fails the request before anything is sent.
- The class `SameOrigin` compares origins with `new URL()`: a relative URL always passes; an absolute one passes only on
  the origin of `baseUrl`, resolved against the page when the base is relative; outside a browser without an absolute
  base every absolute URL is refused. A refused URL gives an `HttpError` with status `0`.

## Consequences

- The core grows by 55 bytes (3846 → 3901, ofetch 4042) for the part and its call, the plugin is 0.18 KB.
- `all` includes the plugin; the option still has to be turned on.
- `Extension` has six parts. The jext aggregator needs `@metapraxis/jext/same-origin` in its own pull request.

## Alternatives considered

- The option in the core: about 120 bytes for a feature that is off by default.
- A ready `beforeRequest` hook: it does not know `baseUrl`, and a URL could still be changed by a later hook.
- `allowAbsoluteUrls: false` as in axios: it also refuses absolute URLs to the own origin.
