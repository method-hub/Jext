# @metapraxis/jext-http

[English version](README.md)

HTTP-клиент, который загружает ресурс и возвращает его уже разобранным по Content-Type. Ядро (3,7 КБ min + gzip,
при бюджете 4 КБ) читает JSON и текст и умеет таймауты; повторы, хуки, XML, HTML, формы, CSV, NDJSON, файлы,
Server-Sent Events, прогресс, dedupe и кэш это плагины, которые ставят, когда они нужны. Пакет устроен как микроядро:
маленькое ядро и плагины, которые встают в фиксированный набор точек расширения
([Плагины](https://github.com/method-hub/Jext/blob/main/packages/http/docs/ru/plugins.md#микроядро-с-фиксированным-набором-точек-расширения)).

```ts
import { http } from '@metapraxis/jext-http';

const { data: user, error } = await http.send<{ id: number; name: string }>('/api/users/1');

if (error) {
    console.log(error.status, error.data); // 404 и разобранное тело ошибки; 0, если ответа не было
} else {
    console.log(user.name);
}
```

`send()` никогда не бросает исключение: любой исход приходит как `{ data, error }`. Успешный ещё и несёт `Response`,
для статуса и заголовков:

```ts
import { http } from '@metapraxis/jext-http';

type User = { id: number; name: string };

const { data, error, response } = await http.get<User[]>('/api/users').query({ page: 2 });
if (!error) console.log(data, Number(response.headers.get('X-Total-Count'))); // тело уже в data
```

Когда нужен throw, ответ с непрочитанным телом, запрос без заголовка клиента или ошибка в логе:

```ts
import { http } from '@metapraxis/jext-http';

type User = { id: number; name: string };
const api = http.extend({ headers: { Authorization: 'Bearer my-token' } });

const user = await http.get<User>('/api/users/1').unwrap(); // данные, или брошенная HttpError
const { data: response, error } = await http.get('/api/export').as('response'); // Response: тело читайте как хотите
await api.get('/public/stats').headers({ Authorization: undefined }); // без токена клиента
if (error) console.error(JSON.stringify(error)); // {"name":"HttpError","message":"404 Not Found","status":404,"url":…,"data":…}
```

```ts
import { http } from '@metapraxis/jext-http';

const token = 'my-token';

await http.post('/api/users').body({ name: 'Alice' }); // JSON с Content-Type: application/json
await http.get('/api/users').query({ page: 2, tags: ['a', 'b'] }).headers({ Authorization: `Bearer ${token}` });
await http.get('/api/users', { query: { page: 2 } }); // те же настройки объектом опций
```

Плагины лежат в subpath-экспортах, поэтому сборщик оставляет только импортированные. Клиент, на который они
поставлены, получает их форматы и методы, в том числе в типах:

```ts
import { http } from '@metapraxis/jext-http';
import { csv } from '@metapraxis/jext-http/csv';
import { sse } from '@metapraxis/jext-http/sse';
import { schema } from '@metapraxis/jext-http/schema';
import { all } from '@metapraxis/jext-http/all'; // все плагины

const api = http.extend({ use: [csv, sse, schema] });

await api.get<string[][]>('/report.csv'); // строки; без плагина тело приходит строкой
api.sse('/events'); // у http нет sse: TypeScript об этом скажет, JavaScript получит HttpError с именем плагина
```

| Плагин | Что добавляет |
| --- | --- |
| `csv` | `text/csv` и `text/tab-separated-values` как `string[][]`, `.as('csv')` |
| `xml` | XML как объект через `fast-xml-parser` (необязательная peer-зависимость: установите её), `.as('xml')` |
| `html` | `text/html` как `Document`, `.as('html')` |
| `ndjson` | `http.ndjson()`: строки NDJSON по мере прихода; `application/x-ndjson` и JSON Lines как массив, `.as('ndjson')` |
| `form` | `multipart/form-data` как `FormData`, `application/x-www-form-urlencoded` как `URLSearchParams` |
| `binary` | файлы и медиа как `Blob`, `application/octet-stream` как `ArrayBuffer`, `.as('blob')`, `.as('arrayBuffer')` |
| `charset` | текст в кодировке, которую объявил сервер (`windows-1251`, `koi8-r`, `shift_jis`…), вместо UTF-8: JSON, текст, XML, CSV и тело ошибки |
| `sse` | `http.sse()`: Server-Sent Events, `text/event-stream` |
| `progress` | `.onUploadProgress()` и `.onDownloadProgress()` |
| `dedupe` | `.dedupe()` и `dedupe: true` |
| `schema` | `.schema()` и опция `schema`: любая Standard Schema проверяет данные и даёт им тип |
| `cache` | `.cache()` и `cache: { ttl, stale }`: ответы GET в памяти, проверка через `ETag`, сброс после POST на их путь |
| `hooks` | опция `hooks`: `beforeRequest` и `afterResponse` вокруг каждого запроса (токен, логи, повтор после 401) |
| `retry` | `.retry()` и опция `retry`: 503, 429 или оборванное соединение повторяются с backoff и `Retry-After` |
| `auth` | `auth: { token, refresh }`: каждый запрос подписан токеном, 401 один раз обновляет его (одно обновление на параллельные 401) и повторяет запрос |
| `queue` | `queue: { limit, rate }`: не больше `limit` запросов в полёте и не больше `rate.count` запусков за `rate.per` мс; `api.all()`, `allSettled()`, `any()` и `race()` для группы запросов, со своим `limit` |
| `paginate` | `.paginate()`: `for await` по страницам, по заголовку `Link` или по курсору вашего API |
| `mock` | `mock({ 'GET /users/:id': … })`: ответы из маршрутов вместо сети, для тестов и прототипов |
| `same-origin` | `sameOrigin: true`: абсолютный URL на другой origin, чем у `baseUrl`, падает, и токен клиента не уходит наружу |
| `decoder` | `decoder({ name, accepts, read })`: формат вашего приложения (YAML, TOML…) в той же цепочке, по Content-Type и в `.as(name)` |

Формат берётся из Content-Type, если вы не выбрали его сами, а с плагином schema любая Standard Schema (Zod,
Valibot, ArkType…) проверяет данные и даёт им тип:

```ts
import { http } from '@metapraxis/jext-http';
import { csv } from '@metapraxis/jext-http/csv';
import { schema } from '@metapraxis/jext-http/schema';
import { z } from 'zod';

const User = z.object({ id: z.number(), name: z.string() });
const api = http.extend({ use: [csv, schema] });

const { data: rows } = await api.get('/report').as('csv'); // string[][], даже если пришёл как text/plain (плагин csv)
const { data: user, error } = await api.get('/api/users/1').schema(User); // тип берётся из схемы (плагин schema)
// error instanceof ValidationError → в error.issues перечислено, что не совпало
```

Клиент для одного API, с таймаутом на попытку и повторами при временных сбоях (плагин retry):

```ts
import { http } from '@metapraxis/jext-http';
import { retry } from '@metapraxis/jext-http/retry';

const token = 'my-token';
const api = http.extend({
    baseUrl: 'https://api.example.com/v2',
    headers: { Authorization: `Bearer ${token}` },
    use: [retry],
});

await api.get('/users').timeout(5000).retry(2); // GET …/v2/users; повторяет 503 и оборванное соединение
```

Любая опция `fetch` для всего клиента или одного запроса и свой `fetch` (обёртка для логов или тестов):

```ts
import { http } from '@metapraxis/jext-http';

const traced: typeof fetch = (input, init) => {
    console.log(input);
    return fetch(input, init);
};
const api = http.extend({ init: { credentials: 'include' }, fetch: traced }); // куки на каждом запросе
await api.get('/report').init({ cache: 'no-store' }); // поверх init клиента, по полям
```

Прогресс загрузки на сервер (через `XMLHttpRequest`, в любом браузере) и скачивания, с плагином `progress`:

```ts
import { http } from '@metapraxis/jext-http';
import { progress } from '@metapraxis/jext-http/progress';

const api = http.extend({ use: [progress] });
const file = new File(['Hello'], 'hello.txt');

await api
    .post('/api/files')
    .body(file)
    .onUploadProgress(({ loaded, total, percent }) => console.log(loaded, total, percent));
await api.get('/api/report.csv').onDownloadProgress(({ loaded }) => console.log(loaded)); // без Content-Length нет total
```

Server-Sent Events с переподключением, в том числе POST с токеном, чего не умеет `EventSource` (плагин `sse`):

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
    console.log(data.text); // без .json() data это строка
}

for await (const event of api.sse('/api/feed').reconnect()) console.log(event.data); // Last-Event-ID при переподключении
```

NDJSON построчно, пока сервер его пишет: хвост журнала, длинная выгрузка, ответ модели (плагин `ndjson`):

```ts
import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';

type Log = { level: string; message: string };

const api = http.extend({ use: [ndjson] });

for await (const log of api.ndjson<Log>('/api/logs')) console.log(log.message); // каждая строка, разобранная, как только пришла
```

Хуки вокруг каждого запроса клиента и один сетевой запрос на одинаковые запросы, отправленные одновременно
(плагины `hooks` и `dedupe`):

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

await Promise.all([api.get('/me'), api.get('/me')]); // один запрос, два результата
```

Ответы GET хранятся в памяти какое-то время, обновляются в фоне и сбрасываются изменением (плагин `cache`); у ky,
ofetch и axios такого нет:

```ts
import { http } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';

const api = http.extend({ use: [cache], cache: { ttl: 60_000, stale: 300_000 } });

await api.get('/users'); // с сервера, потом минуту из памяти
await api.post('/users').body({ name: 'Alice' }); // 2xx сбрасывает /users, и следующий GET спрашивает сервер
api.clearCache(); // при входе и выходе: ничего сохранённого больше не вернётся
```

## Размер и скорость

Ядро весит 3,7 КБ min + gzip (3792 байт) при бюджете 4 КБ, меньше ofetch 1.5 (3,95); со всеми плагинами 11,13 КБ
из 12 КБ, примерно как один ky (10,69) и вдвое меньше axios (22,04). Есть клиенты и меньше (redaxios, up-fetch, wretch, ofetch 2 alpha): в них нет
fluent-запроса, цепочки декодеров или плагинов.
Полная таблица с ценой каждого плагина: [Уроки › Размер](https://github.com/method-hub/Jext/blob/main/packages/http/examples/RUADME.md#размер).

Запрос стоит столько же, сколько с ofetch, примерно втрое меньше, чем с ky, и впятеро меньше, чем с axios; большое
тело JSON и статус ошибки быстрее, чем у любого из них: [Уроки › Скорость](https://github.com/method-hub/Jext/blob/main/packages/http/examples/RUADME.md#скорость).

## Подробнее

- Как это работает, плагины и что возвращает каждый тип содержимого: [docs/ru/](https://github.com/method-hub/Jext/blob/main/packages/http/docs/ru/README.md)
  ([in English](https://github.com/method-hub/Jext/blob/main/packages/http/docs/en/README.md))
- Уроки, каждый рядом с fetch, XMLHttpRequest, axios, ky и ofetch: [examples/](https://github.com/method-hub/Jext/blob/main/packages/http/examples/RUADME.md)
- Что пакет обязан уметь: [spec/](https://github.com/method-hub/Jext/blob/main/packages/http/spec/ru/README.md)
- Решения: [adr/](https://github.com/method-hub/Jext/blob/main/packages/http/adr/ru/README.md)
- Изменения: [CHANGELOG.md](CHANGELOG.md)
- Скилы для ИИ-агентов (Claude Code, Cursor, Codex…): `npx skills add method-hub/jext --skill 'jext-http*'`,
  [все команды](https://github.com/method-hub/jext/blob/HEAD/.github/docs/ru/SKILLS.md)
