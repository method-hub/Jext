# Плагины: `http.extend({ use })`

[English version](../en/plugins.md)

Ядро пакета читает JSON и текст и умеет всё, что нужно запросу: объект запроса, `baseUrl`, заголовки, таймауты,
и результат `{ data, error }`. Остальное это плагины: другие форматы, повторы, хуки, Server-Sent Events, прогресс и
dedupe. Плагин лежит в subpath-экспорте того же пакета, поэтому сборщик оставляет только те плагины, которые
приложение импортировало ([ADR 0012](../../adr/ru/0012-plugins.md), требования
[HTTP-NFR-01](../../spec/ru/quality/HTTP-NFR-01.md) и [HTTP-NFR-02](../../spec/ru/quality/HTTP-NFR-02.md)).

```ts
import { http } from '@metapraxis/jext-http';
import { csv } from '@metapraxis/jext-http/csv';
import { sse } from '@metapraxis/jext-http/sse';

const api = http.extend({ baseUrl: '/api', use: [csv, sse] });

const { data: rows } = await api.get<string[][]>('/report.csv'); // string[][]
for await (const { data } of api.sse('/news').reconnect()) feed.prepend(data);
```

Сам `http` остаётся ядром: `extend()` никогда не меняет клиент, а возвращает новый
([Общие настройки](client.md)).

## Микроядро с фиксированным набором точек расширения

Пакет устроен как микроядро: маленькое ядро и плагины. Ядро просит у `Kit` часть, и `Kit` отдаёт часть первого
установленного плагина, у которого она есть, или `Kit.missing(feature)`. Каждый плагин это один объект `Extension`
(`src/Contract/Extension.ts`), который заполняет только нужные ему части:

| Часть | Что делает | Кто её даёт | Как ядро до неё доходит |
| --- | --- | --- | --- |
| `parsers` | декодеры для цепочки и для `.as()` | xml, csv, html, form, binary, ndjson, sse, `decoder()` | `Kit` строит `Root` и `Picker` |
| `transport` | отправляет запрос со слушателями прогресса | progress | `Kit.transport()` |
| `share` | стоит между клиентом и сетью | dedupe, cache, queue | `Kit.share()`, цепочка |
| `open`, `feed` | открывают поток событий или строк NDJSON | sse, ndjson | `Kit.part('open')`, `Kit.part('feed')` |
| `check` | проверяет декодированные данные | schema | `Kit.part('check')` |
| `guard` | отклоняет URL до отправки | same-origin | `Kit.part('guard')` |
| `retry` | повторяет неудачные попытки, каждую через транспорт с её таймаутом | retry | `Kit.part('retry')` |
| `hook` | вызывает хуки клиента вокруг запроса | hooks | `Kit.part('hook')` |
| `authorize` | подписывает запрос токеном и один раз обновляет его после 401 | auth | `Kit.part('authorize', 'auth')` |
| `paginate` | обходит страницы запроса | paginate | `Kit.part('paginate', 'paginate')` |
| `fetch` | отвечает на каждый запрос вместо сети | `mock()` | `Kit.fetch()` |
| `recode` | переводит текстовое тело в другой кодировке в UTF-8 до разбора | charset | `Kit.decode()`, `Kit.pick()` |
| `group` | отправляет группу запросов и заканчивает её как `all`, `allSettled`, `any` или `race` | queue | `Kit.part('group', 'queue')` |

Опция (`dedupe: true`, `cache: { ttl }`, `sameOrigin: true`, `retry: 2`, `hooks`, `.schema()`) только включает часть,
которую принёс плагин; без плагина её тип `never`. Набор частей задаёт пакет: приложение пишет свой плагин только для
формата, через `decoder()` ([ниже](#формат-приложения-decoder)); `Extension` внутренний, поэтому новая часть это изменение пакета и
ADR, а не плагин приложения.

## Что добавляет каждый плагин

Размер это то, что плагин добавляет к ядру после минификации и gzip, по `tests/Size/Http/Http.all.size.test.ts`
(замер 2026-12-03). Ядро весит 3,51 КБ (3598 байт, бюджет 4096), ядро со всеми плагинами 10,69 КБ (бюджет 12288, [ADR 0030](../../adr/ru/0030-all-budget.md)).

| Плагин | Импорт | Что добавляет | Декодеры · ранг | + КБ |
| --- | --- | --- | --- | --- |
| `sse` | `@metapraxis/jext-http/sse` | `http.sse()`, `.as('sse')` | `SseParser` · 100 | 1,53 |
| `progress` | `@metapraxis/jext-http/progress` | `.onUploadProgress()`, `.onDownloadProgress()` и одноимённые опции | — (транспорт) | 1,04 |
| `dedupe` | `@metapraxis/jext-http/dedupe` | `.dedupe()` и `dedupe: true` | — (общий доступ к запросам) | 0,66 |
| `cache` | `@metapraxis/jext-http/cache` | `.cache()`, `cache: { ttl, stale, limit }` и `clearCache()`: ответы GET в памяти, [Кэш](cache.md) | — (общий доступ к запросам) | 1,39 |
| `schema` | `@metapraxis/jext-http/schema` | `.schema()` и опция `schema`: данные проверяет Standard Schema, [Проверка данных](schema.md) | — (проверка) | 0,29 |
| `sameOrigin` | `@metapraxis/jext-http/same-origin` | опция `sameOrigin`: абсолютный URL на другой origin, чем у `baseUrl`, падает без отправки, [Клиенты](client.md#абсолютный-url-и-заголовки-клиента-плагин-same-origin) | — (проверка URL) | 0,18 |
| `retry` | `@metapraxis/jext-http/retry` | `.retry()` и опция `retry`: неудачные попытки повторяются с backoff и `Retry-After`, [Таймауты и повторы](reliability.md) | — (повторы) | 0,69 |
| `hooks` | `@metapraxis/jext-http/hooks` | опция `hooks`: `beforeRequest` и `afterResponse` вокруг каждого запроса, [Хуки и объединение](hooks.md) | — (хуки) | 0,25 |
| `auth` | `@metapraxis/jext-http/auth` | опция `auth`: токен на каждом запросе, одно обновление на 401, [Авторизация, очередь, страницы и моки](auth-queue-pages.md#auth) | — (authorize) | 0,33 |
| `queue` | `@metapraxis/jext-http/queue` | опция `queue`: `limit` запросов в полёте, `rate` запусков за окно; `api.all()`, `allSettled()`, `any()`, `race()` для группы, [Авторизация, очередь, страницы и моки](auth-queue-pages.md#queue) | — (sharing, group) | 0,81 |
| `paginate` | `@metapraxis/jext-http/paginate` | `.paginate()`: `for await` по страницам, [Авторизация, очередь, страницы и моки](auth-queue-pages.md#paginate) | — (paginate) | 0,23 |
| `csv` | `@metapraxis/jext-http/csv` | CSV и TSV как `string[][]`, `.as('csv')` | `CsvParser` · 90 | 0,28 |
| `binary` | `@metapraxis/jext-http/binary` | файлы и медиа как `Blob`, octet-stream как `ArrayBuffer`, `.as('blob')`, `.as('arrayBuffer')` | `BinaryParser` · 60, `BlobParser` · 70, `MediaParser` · 110 | 0,15 |
| `charset` | `@metapraxis/jext-http/charset` | текст в кодировке из `Content-Type` (`windows-1251`, `koi8-r`, `shift_jis`…) вместо UTF-8, для любого формата и для `error.data`; вложения, `.as('blob')` и `.as('arrayBuffer')` сохраняют свои байты ([ADR 0033](../../adr/ru/0033-charset-plugin.md)) | — (recode) | 0,24 |
| `xml` | `@metapraxis/jext-http/xml` | XML как объект, `.as('xml')` | `XmlParser` · 20 | 0,14 + `fast-xml-parser` |
| `ndjson` | `@metapraxis/jext-http/ndjson` | `http.ndjson()`, поток строк по мере прихода; NDJSON и JSON Lines как массив, `.as('ndjson')` | `NdjsonParser` · 80 | 0,83 |
| `form` | `@metapraxis/jext-http/form` | ответы `FormData` и `URLSearchParams`, `.as('formData')`, `.as('urlencoded')` | `UrlEncodedParser` · 30, `FormDataParser` · 40 | 0,09 |
| `html` | `@metapraxis/jext-http/html` | `text/html` как `Document`, `.as('html')` | `DomParser` · 50 | 0,07 |
| `all` | `@metapraxis/jext-http/all` | все плагины выше, массивом: `use: all` | — | 7,18 |
| `decoder()` | `@metapraxis/jext-http/decoder` | формат приложения: `decoder({ name, accepts, read })` создаёт плагин, `.as(name)` ([ниже](#формат-приложения-decoder)) | `CustomParser` · 115 | 0,15 |
| `mock()` | `@metapraxis/jext-http/mock` | ответы из маршрутов вместо сети: `mock({ 'GET /users/:id': … })` делает плагин, [Авторизация, очередь, страницы и моки](auth-queue-pages.md#mock); не входит в `all` | — (fetch) | 0,48 |

В ядре остаются `EmptyParser` (ранг 0), `JsonParser` (10) и `TextParser` (120). `fast-xml-parser` это необязательная
peer-зависимость: приложение, которое импортирует плагин xml, ставит её само. UMD-файл (`index.umd.js`, для тега
`<script>`) содержит ядро и все плагины вместе с `fast-xml-parser` и отдаёт плагины как `JextHttp.csv`,
`JextHttp.all` и так далее.

## Классы

```mermaid
classDiagram
    direction LR

    class Plugin~F~ {
        <<interface>>
        name: string
        ~features: F
    }

    class Extension {
        <<interface>>
        name: string
        parsers: Placed[]
        +transport(url, options) Transport
        +share() Sharing
        +open(kernel, url, options) StreamRequest
        +check(data, schema, response) Promise~Result~
        +guard(base, url) void
        +retry(request, retry, transport) Promise~Response~
        +hook(hooks, request, send) Promise~Response~
        +authorize(auth, request, send) Promise~Response~
        +paginate(page, options) AsyncIterable~Result~
        +fetch(url, init) Promise~Response~
    }

    class Placed {
        <<interface>>
        decoder: Decoder
        rank: number
        formats: Format[]
    }

    class Kit {
        -Placed[] placed
        -Extension[] extensions
        -Root chain
        -Picker picker
        +with(plugins) Kit
        +decode(response) Promise~unknown~
        +pick(response, format) Promise~unknown~
        +transport(url, options) Transport
        +share() Sharing or null
        +part(key, feature) part
        +check(data, schema, response) Promise~Result~
        +guard(base, url) void
        +retry(request, retry, transport) Promise~Response~
        +hook(hooks, request, send) Promise~Response~
        +fetch(send) Fetch
        +part(key, feature) Extension[key]
        +missing(feature)$ HttpError
    }

    class Http {
        -Kit kit
        -Sharing sharing
        +extend(options) Http
        +sse(url, options) StreamRequest
        +exchange(url, init) Promise~Response~
        +failure(response) Promise~HttpError~
    }

    class Kernel {
        <<interface>>
        +exchange(url, init) Promise~Response~
        +failure(response) Promise~HttpError~
    }

    class Sharing {
        <<interface>>
        +share(request, options, run) Promise~Response~
    }

    Plugin <.. Extension : the same object, typed for users
    Extension o-- Placed
    Kit o-- Extension
    Kit o-- Root
    Kit o-- Picker
    Http o-- Kit
    Kernel <|.. Http
    Sharing <|.. Inflight
    Sharing <|.. Store
    Sharing <|.. Queue
    Extension ..> Transport : progress
    Extension ..> Sharing : dedupe, cache
    Extension ..> EventStream : sse
    Extension ..> Validator : schema
    Extension ..> Retrying : retry
    Extension ..> HookRunner : hooks
    Extension ..> Authorizer : auth
    Extension ..> Pager : paginate
    Extension ..> Mocker : mock
```

| Файл | Что делает |
| --- | --- |
| `src/Contract/Plugin.ts` | `Plugin<F>`, публичный тип плагина. У него есть только `name`: возможности `F` живут в типе (`'~features'` никогда не задаётся), поэтому клиент, который вернул `extend()`, знает, что поставлено. `Installs<P>` читает их обратно. |
| `src/Contract/Extension.ts` | `Extension`, то, чем плагин является внутри: его декодеры с рангом и их форматы и, если нужно, транспорт (progress), общий доступ к запросам (dedupe, cache: `share(next)` получает sharing плагинов, установленных раньше) открытие потока (sse), проверка декодированных данных (schema: `check(data, schema, response)`) проверка URL до отправки (same-origin: `guard(base, url)`) повторы неудачных попыток (retry: `retry(request, retry, transport)`) хуки вокруг запроса (hooks: `hook(hooks, request, send)`), токен запроса (auth: `authorize(auth, request, send)`), страницы запроса (paginate: `paginate(page, options)`) или `fetch`, который отвечает вместо сети (`mock()`). Каждый объект плагина это `Extension`, типизированный как `Plugin`. |
| `src/Contract/Feature.ts` | `Feature` (формат, `'progress'`, `'dedupe'`, `'cache'`, `'schema'`, `'sameOrigin'`, `'retry'`, `'hooks'`, `'auth'`, `'queue'` или `'paginate'`), `Core` (`'json' \| 'text'`) и `Installed<K, F, T>`, который даёт опции её тип, только если у клиента есть эта возможность. |
| `src/Contract/Client.ts` | `Client<F>` и `Http<F>`, публичный тип клиента с возможностями `F`; `Streaming` добавляет `sse()`, когда в `F` есть `'sse'`. |
| `src/Contract/Kernel.ts`, `Sharing.ts` | Что плагин может попросить у клиента (отправить один запрос через его хуки, собрать ошибку для статуса ошибки) и что плагины dedupe и cache отдают обратно: `Sharing`, который передаёт запрос дальше со своей опцией выключенной и чей `clear()` (его вызывает `clearCache()`) тоже идёт дальше в `next`. |
| `src/Root/Kit.ts` | Всё, что один клиент умеет разбирать и делать. Собирается из ядра и установленных плагинов; сортирует все декодеры по рангу в `Root` и заполняет `Picker` форматами. |
| `plugins/*.ts` | По плагину на файл; `all.ts` перечисляет их. |

## По шагам

`http.extend({ use: [csv] })`, потом `api.get('/report.csv')`, сервер отвечает `text/csv`:

1. `Http.extend()` сливает опции, как и раньше, и вызывает `kit.with([csv])`.
2. `Kit.with()` пропускает уже установленные плагины (по `name`); если есть новый, возвращает новый `Kit` с тем же
   ядром и ещё одним расширением, иначе тот же самый. Старый клиент сохраняет свой kit.
3. Конструктор `Kit` складывает декодеры ядра и всех плагинов в один список, сортирует его по рангу и добавляет их в
   новый `Root` в этом порядке: `EmptyParser` 0, `JsonParser` 10, `CsvParser` 90, `TextParser` 120. `Picker`
   получает `json`, `text` и `csv`.
4. Запрос идёт через `Delivery`, как всегда. `kit.transport()` возвращает `fetch`, потому что слушателя прогресса нет.
5. `kit.decode()` опрашивает цепочку: `EmptyParser` и `JsonParser` отвечают «нет», `CsvParser` отвечает «да» и
   возвращает строки.
6. Без плагина тот же ответ доходит до `TextParser`, который принимает `text/*`: `data` это CSV строкой.

Порядок в `use` не важен: решают ранги, поэтому `use: [csv, xml]` и `use: [xml, csv]` собирают одну и ту же цепочку,
а плагин, переданный дважды или уже поставленный родительским клиентом, ставится один раз.

## Возможность без своего плагина

Типы не предлагают того, что не установлено, а JavaScript, у которого типов нет, получает ошибку, где сказано, что
поставить, вместо `undefined is not a function`:

| Вызов на клиенте без плагина | TypeScript | Во время выполнения |
| --- | --- | --- |
| `http.sse(url)` | у типа нет `sse` | бросает `HttpError('No plugin adds "sse": install it with http.extend({ use: [plugin] })')` |
| `.as('csv')` | `'csv'` не подходит по типу | `{ data: null, error: HttpError('No plugin adds "csv": …') }` |
| `.onUploadProgress()`, `.onDownloadProgress()` | методов нет; у опций тип `never` | `{ data: null, error: HttpError('No plugin adds "progress": …') }`, ничего не отправляется |
| `.dedupe()`, `dedupe: true` | метода нет; у опции тип `never` | `{ data: null, error: HttpError('No plugin adds "dedupe": …') }`, ничего не отправляется |
| `.cache()`, `cache: { ttl }` | метода нет; у опции тип `never` | `{ data: null, error: HttpError('No plugin adds "cache": …') }`, ничего не отправляется |
| `sameOrigin: true` | у опции тип `never` | `{ data: null, error: HttpError('No plugin adds "sameOrigin": …') }`, ничего не отправляется |
| `auth: { token }` | у опции тип `never` | `{ data: null, error: HttpError('No plugin adds "auth": …') }`, ничего не отправляется |
| `queue: { limit }` | у опции тип `never` | `{ data: null, error: HttpError('No plugin adds "queue": …') }`, ничего не отправляется |
| `.paginate()` | метода нет | бросает `HttpError('No plugin adds "paginate": …')` |
| `api.all()`, `allSettled()`, `any()`, `race()` | методов нет | бросает `HttpError('No plugin adds "queue": …')` |
| ответ в формате без декодера | — | разбирает ядро: `text/*`, XML, NDJSON и urlencoded строкой, остальное `ArrayBuffer` |

`sse()` бросает, потому что возвращает объект потока, а не результат; его ошибки и так бросаются из цикла
([События сервера](streams.md)). `.paginate()` бросает по той же причине: он возвращает страницы, а не результат.

## Как типы следуют за плагинами

```ts
const core = http; // Http<'json' | 'text'>
const api = http.extend({ use: [csv, sse] }); // Http<'json' | 'text' | 'csv' | 'sse'>

api.get(url).as('csv'); // HttpRequest<string[][], unknown, 'json' | 'text' | 'csv' | 'sse'>
core.get(url).as('csv'); // не компилируется
```

- `extend<P>(options: ExtendOptions<F | Installs<P[number]>, P>)` выводит кортеж плагинов из `use` и возвращает
  `Http<F | Installs<P[number]>>`: возможности родителя плюс возможности плагинов.
- Запрос тоже несёт возможности: `HttpRequest<T, E, F>` это `Chained<T, E, F, false>`, пересечение `RequestBase`
  (всегда) с `RequestDedupe`, когда в `F` есть `'dedupe'`, `RequestCache`, когда есть `'cache'`, `RequestPaginate`, когда есть `'paginate'`, и `RequestDownload`, когда есть `'progress'`;
  `BodyRequest` добавляет `RequestBody` и, с `'progress'`, `RequestUpload`.
- `.as<K extends FormatName<F>>(format: K)` принимает только установленные форматы: встроенные и имена плагинов
  `decoder()`; `FormatData<F, K, T>` это тип данных для этого формата.
- `Installed<'progress', F, ProgressListener>` делает `onUploadProgress` в опциях типом `never`, пока плагина нет.

## Формат приложения: `decoder()`

Приложение, которое читает YAML, TOML, MessagePack или свой `application/vnd.company+text`, не читает тело руками
после `.as('text')`. `decoder()` из `@metapraxis/jext-http/decoder` превращает две функции в плагин: `accepts`
говорит, когда ответ в этом формате, `read` читает его. Плагин встаёт в ту же цепочку, что и встроенные декодеры,
поэтому работает на каждом запросе клиента, в `.as()` и со `.schema()`
([ADR 0016](../../adr/ru/0016-custom-decoders.md), требование [HTTP-FMT-08](../../spec/ru/formats/HTTP-FMT-08.md)).

```ts
import { http } from '@metapraxis/jext-http';
import { decoder } from '@metapraxis/jext-http/decoder';
import { schema } from '@metapraxis/jext-http/schema';
import YAML from 'yaml';

const yaml = decoder<'yaml', Config>({
    name: 'yaml',
    accepts: ({ contentType }) => contentType.includes('yaml'),
    read: async (response) => YAML.parse(await response.text()),
});

const api = http.extend({ use: [yaml, schema] });

const { data } = await api.get<Config>('/config.yaml'); // по Content-Type: application/yaml
const { data: forced } = await api.get('/config').as('yaml'); // Config, даже если пришёл text/plain
const { data: checked } = await api.get('/config.yaml').schema(Config); // и проверка схемой
```

| Опция | Что это |
| --- | --- |
| `name` | имя формата и плагина, аргумент `.as()` |
| `accepts(data)` | `true`, когда ответ в этом формате; в `data` есть `contentType`, `status`, `headers` и остальное из `Data` |
| `read(response)` | читает тело `Response`; то, что она вернёт, становится `data` |
| `rank` | место в цепочке, по умолчанию 115: после всех встроенных декодеров (`MediaParser` плагина binary имеет 110), раньше `TextParser` (120). Меньший ранг перебивает встроенный декодер, например JSON с `BigInt` раньше `JsonParser` (10) |

```mermaid
sequenceDiagram
    participant R as Root
    participant C as CustomParser
    participant A as accepts()
    participant D as read()
    R->>C: parse(data)
    C->>A: accepts(data)
    A-->>C: true
    C-->>R: true
    R->>C: wrap(response)
    C->>D: read(response)
    D-->>C: Config
    C-->>R: Config
```

- **Типы.** `decoder<'yaml', Config>()` возвращает `Plugin<CustomFormat<'yaml', Config>>`. `CustomFormat` это
  возможность, как `'csv'`, поэтому `.as('yaml')` компилируется только на клиенте с этим плагином и возвращает
  `Config`. Без аргументов типа `name` выводится сам, а данные имеют тип `unknown`.
- **Ошибки.** То, что бросает `accepts` или `read`, становится результатом `{ data: null, error }` с
  `HttpError('The yaml decoder could not decode the response body')`, его `status`, `response` и брошенной ошибкой в
  `cause`: по имени видно, чей декодер упал.
- **Несколько декодеров.** `decoder()` создаёт свой класс на каждый вызов (`class extends CustomParser`), а цепочка
  хранит один декодер на класс, поэтому два плагина из `decoder()` никогда не заменяют друг друга.
- **Без плагина** ответ в этом формате читает ядро: `text/*` строкой, всё остальное как `ArrayBuffer`.

Урок [Прочитать формат своего приложения](../../examples/36.format.custom/ru.md) показывает ту же задачу на fetch,
XHR, axios (`transformResponse`), ky и ofetch (`parseResponse`).

## Как добавить плагин

1. Написать `plugins/<name>.ts`: `const extension: Extension` с `name`, равным имени файла, и экспорт
   `export const <name>: Plugin<'<feature>'> = extension;` с JSDoc и `@example`. Декодер идёт в `parsers` с рангом,
   который ставит его раньше всех декодеров, которые тоже приняли бы его ответы.
2. Новый формат получает ключ в `Formats` (`src/Contract/Format.ts`); возможность, которая не формат, идёт в
   `Feature`, а её методы и опции типизируются через `Installed`.
3. Добавить его в `plugins/all.ts`, `umd.ts`, входы `vite.config.ts` и `exports` файла `package.json`.
4. Тесты: собственный код плагина в `tests/Unit/`, `http.extend({ use: [plugin] })` против локального сервера в
   `tests/Feature/Http/` и ошибка без плагина.
5. Обновить эту главу, `formats.md`, если плагин разбирает ответы, `README.md`/`RUADME.md`, таблицу размеров здесь
   и спецификацию.

## Где это протестировано

| Что | Тесты |
| --- | --- |
| `Kit` | `tests/Unit/Root/Kit/`: декодеры по рангу, декодер плагина встаёт по рангу, плагин поставлен дважды, ошибки отсутствующего формата, транспорта и потока, `fetch` без слушателей, нет общего доступа без dedupe или cache, sharing выстроены в порядке `use`, проверка плагина schema и ошибка без него, части retry и hook и ошибки без них |
| типы | `tests/Unit/Http/Http.extend.use.types.test.ts`: `sse()`, `.as('csv')` и методы прогресса появляются только со своим плагином; `use: all` |
| ядро без плагинов | `tests/Feature/Http/Http.core.*`: другие форматы строкой, ошибки `sse()`, `.as()`, прогресса, dedupe, cache и schema |
| каждый плагин | `tests/Feature/Http/` и `tests/Integration/Http/` для его форматов и методов, уроки в `examples/` |
| размер | `tests/Size/Http/Http.core.size.test.ts` (ядро против ofetch, ky, axios), `Http.all.size.test.ts` (все плагины против ky, axios; цена каждого плагина) |
