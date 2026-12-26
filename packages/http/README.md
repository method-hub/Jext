# @metapraxis/jext-http

[Русская версия](https://github.com/method-hub/Jext/blob/main/packages/http/RUADME.md)

HTTP client that fetches a resource and returns it already parsed by Content-Type. The core (3.7 KB min + gzip,
with a budget of 4 KB) reads JSON and text and has timeouts; retries, hooks, XML, HTML, forms, CSV,
NDJSON, files, Server-Sent Events, progress, dedupe and a cache are plugins you install when you need them. It is built
as a microkernel: a small core and plugins that fit a fixed set of extension points
([Plugins](https://github.com/method-hub/Jext/blob/main/packages/http/docs/en/plugins.md#a-microkernel-with-a-fixed-set-of-extension-points)).

```ts
import { http } from '@metapraxis/jext-http';

const { data: user, error } = await http.send<{ id: number; name: string }>('/api/users/1');

if (error) {
    console.log(error.status, error.data); // 404 and the decoded error body; 0 when there was no response
} else {
    console.log(user.name);
}
```

`send()` never throws: every outcome is `{ data, error }`. A successful one also carries the `Response`, for its
status and headers:

```ts
import { http } from '@metapraxis/jext-http';

type User = { id: number; name: string };

const { data, error, response } = await http.get<User[]>('/api/users').query({ page: 2 });
if (!error) console.log(data, Number(response.headers.get('X-Total-Count'))); // the body is already in data
```

When you want a throw, a response with its body not read, a header of the client left out or an error in a log:

```ts
import { http } from '@metapraxis/jext-http';

type User = { id: number; name: string };
const api = http.extend({ headers: { Authorization: 'Bearer my-token' } });

const user = await http.get<User>('/api/users/1').unwrap(); // the data, or the HttpError thrown
const { data: response, error } = await http.get('/api/export').as('response'); // a Response: read its body as you like
await api.get('/public/stats').headers({ Authorization: undefined }); // without the token of the client
if (error) console.error(JSON.stringify(error)); // {"name":"HttpError","message":"404 Not Found","status":404,"url":…,"data":…}
```

```ts
import { http } from '@metapraxis/jext-http';

const token = 'my-token';

await http.post('/api/users').body({ name: 'Alice' }); // JSON with Content-Type: application/json
await http.get('/api/users').query({ page: 2, tags: ['a', 'b'] }).headers({ Authorization: `Bearer ${token}` });
await http.get('/api/users', { query: { page: 2 } }); // the same settings as an options object
```

Plugins come from subpath exports, so a bundler keeps only those you import. The client they are installed on gets
their formats and methods, in the types too:

```ts
import { http } from '@metapraxis/jext-http';
import { csv } from '@metapraxis/jext-http/csv';
import { sse } from '@metapraxis/jext-http/sse';
import { schema } from '@metapraxis/jext-http/schema';
import { all } from '@metapraxis/jext-http/all'; // every plugin

const api = http.extend({ use: [csv, sse, schema] });

await api.get<string[][]>('/report.csv'); // rows; without the plugin the body comes back as a string
api.sse('/events'); // http.sse does not exist: TypeScript says so, JavaScript gets an HttpError naming the plugin
```

| Plugin | Adds |
| --- | --- |
| `csv` | `text/csv` and `text/tab-separated-values` as `string[][]`, `.as('csv')` |
| `xml` | XML as an object through `fast-xml-parser` (an optional peer dependency: install it), `.as('xml')` |
| `html` | `text/html` as a `Document`, `.as('html')` |
| `ndjson` | `http.ndjson()`: the lines of NDJSON while they arrive; `application/x-ndjson` and JSON Lines as an array, `.as('ndjson')` |
| `form` | `multipart/form-data` as `FormData`, `application/x-www-form-urlencoded` as `URLSearchParams` |
| `binary` | files and media as `Blob`, `application/octet-stream` as `ArrayBuffer`, `.as('blob')`, `.as('arrayBuffer')` |
| `charset` | text in the charset the server declares (`windows-1251`, `koi8-r`, `shift_jis`…) instead of UTF-8: JSON, text, XML, CSV and the error body |
| `sse` | `http.sse()`: Server-Sent Events, `text/event-stream` |
| `progress` | `.onUploadProgress()` and `.onDownloadProgress()` |
| `dedupe` | `.dedupe()` and `dedupe: true` |
| `schema` | `.schema()` and the `schema` option: any Standard Schema checks the data and gives it a type |
| `cache` | `.cache()` and `cache: { ttl, stale }`: GET responses kept in memory, revalidated with `ETag`, dropped after a POST to their path |
| `hooks` | the `hooks` option: `beforeRequest` and `afterResponse` around every request (a token, logs, a retry after 401) |
| `retry` | `.retry()` and the `retry` option: a 503, a 429 or a dropped connection repeated with backoff and `Retry-After` |
| `auth` | `auth: { token, refresh }`: every request signed with a token, a 401 renews it once (one renewal for parallel 401s) and repeats the request |
| `queue` | `queue: { limit, rate }`: no more than `limit` requests in flight and `rate.count` started in `rate.per` ms; `api.all()`, `allSettled()`, `any()` and `race()` for a group of requests, with their own `limit` |
| `paginate` | `.paginate()`: `for await` over the pages, by the `Link` header or a cursor of your API |
| `mock` | `mock({ 'GET /users/:id': … })`: answers from routes instead of the network, for tests and prototypes |
| `same-origin` | `sameOrigin: true`: an absolute URL to another origin than `baseUrl` fails, so the client's token never leaves it |
| `decoder` | `decoder({ name, accepts, read })`: a format of your app (YAML, TOML…) in the same chain, by Content-Type and in `.as(name)` |

The format comes from Content-Type unless you choose it, and with the schema plugin any Standard Schema (Zod, Valibot,
ArkType…) checks the data and gives it a type:

```ts
import { http } from '@metapraxis/jext-http';
import { csv } from '@metapraxis/jext-http/csv';
import { schema } from '@metapraxis/jext-http/schema';
import { z } from 'zod';

const User = z.object({ id: z.number(), name: z.string() });
const api = http.extend({ use: [csv, schema] });

const { data: rows } = await api.get('/report').as('csv'); // string[][], even if sent as text/plain (csv plugin)
const { data: user, error } = await api.get('/api/users/1').schema(User); // typed by the schema (schema plugin)
// error instanceof ValidationError → error.issues lists what did not match
```

A client for one API, with a timeout per attempt and retries for transient failures (retry plugin):

```ts
import { http } from '@metapraxis/jext-http';
import { retry } from '@metapraxis/jext-http/retry';

const token = 'my-token';
const api = http.extend({
    baseUrl: 'https://api.example.com/v2',
    headers: { Authorization: `Bearer ${token}` },
    use: [retry],
});

await api.get('/users').timeout(5000).retry(2); // GET …/v2/users; repeats a 503 or a dropped connection
```

Any option of `fetch` for the whole client or one request, and your own `fetch` (a wrapper for logs or tests):

```ts
import { http } from '@metapraxis/jext-http';

const traced: typeof fetch = (input, init) => {
    console.log(input);
    return fetch(input, init);
};
const api = http.extend({ init: { credentials: 'include' }, fetch: traced }); // cookies on every request
await api.get('/report').init({ cache: 'no-store' }); // over the init of the client, field by field
```

Progress of an upload (through `XMLHttpRequest`, in every browser) and of a download, with the `progress` plugin:

```ts
import { http } from '@metapraxis/jext-http';
import { progress } from '@metapraxis/jext-http/progress';

const api = http.extend({ use: [progress] });
const file = new File(['Hello'], 'hello.txt');

await api
    .post('/api/files')
    .body(file)
    .onUploadProgress(({ loaded, total, percent }) => console.log(loaded, total, percent));
await api.get('/api/report.csv').onDownloadProgress(({ loaded }) => console.log(loaded)); // no Content-Length: no total
```

Server-Sent Events with reconnects, also as a POST with a token, which `EventSource` cannot do (`sse` plugin):

```ts
import { http } from '@metapraxis/jext-http';
import { sse } from '@metapraxis/jext-http/sse';

type Delta = { text: string };

const token = 'my-token';
const api = http.extend({ use: [sse] });
const chat = api
    .sse('/api/chat')
    .headers({ Authorization: `Bearer ${token}` })
    .body({ prompt: 'Hello' })
    .json<Delta>();

for await (const { data } of chat) {
    console.log(data.text); // data is a string without .json()
}

for await (const event of api.sse('/api/feed').reconnect()) console.log(event.data); // Last-Event-ID on reconnect
```

NDJSON read line by line while the server writes it: a log tail, a long export, the output of a model (`ndjson`
plugin):

```ts
import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';

type Log = { level: string; message: string };

const api = http.extend({ use: [ndjson] });

for await (const log of api.ndjson<Log>('/api/logs')) console.log(log.message); // each line, parsed, as soon as it arrives
```

Hooks around every request of a client, and one network request for identical requests sent at the same moment
(`hooks` and `dedupe` plugins):

```ts
import { http, type BeforeRequest } from '@metapraxis/jext-http';
import { dedupe } from '@metapraxis/jext-http/dedupe';
import { hooks } from '@metapraxis/jext-http/hooks';

const getToken = async () => 'my-token';
const sign: BeforeRequest = async ({ url, init }) => {
    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${await getToken()}`);
    return { url, init: { ...init, headers } };
};
const api = http.extend({ use: [hooks, dedupe], dedupe: true, hooks: { beforeRequest: [sign] } });

await Promise.all([api.get('/me'), api.get('/me')]); // one request, two results
```

GET responses kept in memory for a while, refreshed in the background and dropped by a change (`cache` plugin), which
ky, ofetch and axios do not have:

```ts
import { http } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';

const api = http.extend({ use: [cache], cache: { ttl: 60_000, stale: 300_000 } });

await api.get('/users'); // from the server, then from memory for a minute
await api.post('/users').body({ name: 'Alice' }); // a 2xx drops /users, so the next GET asks the server
api.clearCache(); // on sign-in and sign-out: nothing stored is returned again
```

## Size and speed

The core is 3.7 KB min + gzip (3792 bytes) of a 4 KB budget, less than ofetch 1.5 (3.95); with every plugin it is
11.13 KB of 12 KB, about as much as ky alone (10.69) and half of axios (22.04). Smaller clients exist (redaxios, up-fetch, wretch, ofetch 2
alpha): they leave out a fluent request, a chain of decoders or plugins. The full table, with the cost of each plugin: [Lessons › Size](https://github.com/method-hub/Jext/blob/main/packages/http/examples/README.md#size).

A request costs as much as with ofetch, about three times less than with ky and five times less than with axios; a
large JSON body and an error status are faster than with any of them: [Lessons › Speed](https://github.com/method-hub/Jext/blob/main/packages/http/examples/README.md#speed).

## Read more

- How it works, the plugins and what each content type returns: [docs/en/](https://github.com/method-hub/Jext/blob/main/packages/http/docs/en/README.md)
  ([по-русски](https://github.com/method-hub/Jext/blob/main/packages/http/docs/ru/README.md))
- Lessons, each next to fetch, XMLHttpRequest, axios, ky and ofetch: [examples/](https://github.com/method-hub/Jext/blob/main/packages/http/examples/README.md)
- What the package must do: [spec/](https://github.com/method-hub/Jext/blob/main/packages/http/spec/en/README.md)
- Decisions: [adr/](https://github.com/method-hub/Jext/blob/main/packages/http/adr/en/README.md)
- Changes: [CHANGELOG.md](CHANGELOG.md)
- Skills for AI agents (Claude Code, Cursor, Codex…): `npx skills add method-hub/jext --skill 'jext-http*'`,
  [all commands](https://github.com/method-hub/jext/blob/HEAD/.github/docs/en/SKILLS.md)
