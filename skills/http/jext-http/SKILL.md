---
name: jext-http
description: "Overview of @metapraxis/jext-http, a small fetch-based HTTP client built as a core plus plugins. Use when a project imports @metapraxis/jext-http or @metapraxis/jext, when choosing which jext-http plugin a feature needs, or before writing any request code with it. Points to the jext-http-core, jext-http-migrate and per-plugin skills."
---

# jext-http

`@metapraxis/jext-http` is an HTTP client on top of `fetch` for the browser and Node 24+. It sends a request, decodes
the response by its Content-Type and returns `{ data, error, response }`. It never throws unless you ask for it.

It is a microkernel: a small core (JSON, text, timeouts, query, headers, `baseUrl`) and plugins. A plugin is a subpath
export with the same name as its skill: the skill `jext-http-retry` covers `@metapraxis/jext-http/retry`.

```ts
import { http } from '@metapraxis/jext-http';
import { retry } from '@metapraxis/jext-http/retry';
import { cache } from '@metapraxis/jext-http/cache';

const api = http.extend({ baseUrl: 'https://api.example.com', use: [retry, cache], retry: 2 });

const { data: user, error } = await api.get<User>('/users/1');

if (error) {
    console.log(error.status, error.data); // 0 when no response came
}
```

The aggregator `@metapraxis/jext` re-exports the same API: `import { http } from '@metapraxis/jext'` and every plugin
as `@metapraxis/jext/<name>`. Use one of the two packages in a project, not both.

## Which skill to open

| Task | Skill |
| --- | --- |
| Send a request, read `{ data, error }`, headers, query, body, timeout, abort, `extend`, `unwrap`, `.as()` | `jext-http-core` |
| Move code from axios, ky, ofetch or plain fetch | `jext-http-migrate` |
| Repeat a 503, a 429 or a dropped connection | `jext-http-retry` |
| Share identical GET requests in flight | `jext-http-dedupe` |
| Keep GET responses in memory, revalidate with ETag | `jext-http-cache` |
| Limit requests in flight or per second; `all`, `allSettled`, `any`, `race` | `jext-http-queue` |
| Walk pages with `for await` | `jext-http-paginate` |
| Sign requests with a token and renew it on 401 | `jext-http-auth` |
| Run code before every request or after every response | `jext-http-hooks` |
| Keep the token from leaving the API origin | `jext-http-same-origin` |
| Server-Sent Events, also over POST | `jext-http-sse` |
| NDJSON or JSON Lines, line by line | `jext-http-ndjson` |
| Upload and download progress | `jext-http-progress` |
| XML, CSV, HTML, form data, files and binary data | `jext-http-xml`, `jext-http-csv`, `jext-http-html`, `jext-http-form`, `jext-http-binary` |
| Text in `windows-1251`, `shift_jis` and other charsets | `jext-http-charset` |
| Validate data with Zod, Valibot, ArkType | `jext-http-schema` |
| Answer requests from routes in tests and prototypes | `jext-http-mock` |
| Your own format (YAML, TOML…) | `jext-http-decoder` |

## Rules

- Install a plugin once, on the client: `http.extend({ use: [plugin] })`. The client it returns has the plugin's
  methods and options in its types; the base `http` does not.
- Calling a feature without its plugin gives an `HttpError` that names the plugin
  (`No plugin adds "retry": install it with http.extend({ use: [plugin] })`), not a silent no-op.
- `use: [all]` from `@metapraxis/jext-http/all` installs every plugin except `mock` and `decoder`. Prefer the
  plugins the app needs: a bundler keeps only what is imported.
- Always check `error` before using `data`; `data` is `null` when there is an error.
- Keep one client per API, made with `extend()`, and import it where requests are sent.

## Reference

- Package README: https://github.com/method-hub/jext/blob/HEAD/packages/http/README.md
- Lessons, each task next to fetch, axios, ky and ofetch: https://github.com/method-hub/jext/tree/HEAD/packages/http/examples
