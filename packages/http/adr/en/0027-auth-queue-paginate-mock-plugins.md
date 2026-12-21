# 0027. http: the auth, queue, paginate and mock plugins

[Русская версия](../ru/0027-auth-queue-paginate-mock-plugins.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

With retries and hooks moved out of the core ([0024](0024-retry-plugin.md), [0025](0025-hooks-plugin.md)), four
features were left that apps write by hand around every client: a token renewed after a 401 (axios interceptors, ky
`afterResponse`, ofetch `onResponseError`, each racing parallel 401s), a limit of requests in flight (`p-limit`), the
pages of a list (ky sends users to `fetch-extras`) and answers for tests (msw, axios-mock-adapter). None of the
competitors has them built in. Dan asked for all four in one pull request and accepted the defaults below.

## Decision

- **auth** (`@metapraxis/jext-http/auth`, feature `'auth'`): the option `auth: { token, refresh?, scheme? }` of
  `ClientOptions`. `token()` is a function, asked before every request, so a token renewed elsewhere is used at once.
  On a 401, `refresh()` is called once for every request that got the 401 at the same time (a promise per `auth`
  object) and the request is sent once more. A failed `refresh()` gives an `HttpError` with status 401 and the error
  as `cause`. A new part of `Extension`, `authorize(auth, request, send)`, runs around the hooks, so they see the
  signed request; `Http.exchange()` uses it too.
- **queue** (`@metapraxis/jext-http/queue`, feature `'queue'`): the option `queue: { limit?, rate? }`. A `Sharing`
  that wraps `run`, so cached and shared responses never wait; a waiting request leaves on the abort of its signal.
- **paginate** (`@metapraxis/jext-http/paginate`, feature `'paginate'`): `.paginate({ next?, max? })` on a request
  returns `AsyncIterable<Result<T, E>>`. The next page is the `rel="next"` link of `Link` or what `next(data,
  response)` returns. Each page is `{ data, error }` and the walk ends after the first error, like every result of the
  package, instead of throwing. A new part, `paginate(page, options)`, and `Sender.paginate()`.
- **mock** (`@metapraxis/jext-http/mock`): a factory `mock(routes)`, like `decoder()`, so not in `all`. A new part,
  `fetch`, which `Kit.fetch()` puts before the `fetch` option of the client and the global one. A request no route
  matches fails with `HttpError('No mock for GET /path')` instead of reaching the network.
- `Kit.part()` becomes public: `Http` calls the parts of auth and paginate through it, instead of two methods of `Kit`
  that would only pass the arguments on.
- Promise-like `all`, `allSettled`, `any` and `race` with `limit` and `rate` come later, in their own pull request.

## Consequences

- The core grows from 3194 to 3321 bytes min + gzip (budget 4096); auth adds 0.33 KB, queue 0.37 KB, paginate
  0.23 KB, mock 0.48 KB. The core with every plugin is 9.98 KB of 10 KB: little room is left, and the next feature of
  the core or of `all` must be weighed against it.
- `Extension` has eleven parts; `.paginate()` without the plugin throws `Kit.missing('paginate')`, `auth` and `queue`
  give it as the result.
- A lesson, 54, shows auth next to the other tools. The jext aggregator needs `@metapraxis/jext/{auth,queue,paginate,mock}`
  in its own pull request.

## Alternatives considered

- auth on top of the hooks plugin: one part less, but two plugins for one task, and the hooks part can belong to only
  one plugin.
- A token as a string: simpler, but a renewed token would need a new client.
- paginate throwing on an error page: the loop reads like `for await` of `http.sse()`, but every other request of the
  package returns `{ data, error }`.
- A mock that sends unmatched requests to the network: convenient, but a test could reach a real server by mistake.
