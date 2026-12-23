# Объект запроса

[English version](../en/requests.md)

`http.get()`, `http.post()` и остальные методы ничего не отправляют. Они возвращают **объект запроса**: описание
запроса (метод, URL, опции), которое можно уточнять звено за звеном. Отправляется он, когда его дожидаются через
`await` ([ADR 0005](../../adr/ru/0005-request-object.md)).

```ts
const { data, error } = await http
    .post<User, ApiError>('/api/users')
    .headers({ Authorization: `Bearer ${token}` })
    .query({ invite: true })
    .body({ name: 'Alice' });

await http.post<User>('/api/users', { headers: { Authorization: `Bearer ${token}` }, query: { invite: true }, body: { name: 'Alice' } }); // тот же запрос
```

## Файлы и что делает каждый

| Файл | Что это | Что делает | Кто использует |
| --- | --- | --- | --- |
| `src/Request/FluentRequest.ts` | класс | Хранит один запрос (`Target`: метод, URL, опции). Методы цепочки возвращают новый `FluentRequest`; `then()` собирает URL и `RequestInit` и отправляет их один раз. | его создают `Http.get/post/…` |
| `src/Request/Encoder.ts` | класс, статический | Превращает значение из `.body()` в то, что отправит `fetch`, и говорит, какой нужен Content-Type. | `FluentRequest.init()` |
| `src/Request/QueryString.ts` | класс, статический | Добавляет параметры запроса к строке URL. | `FluentRequest.url()` |
| `src/Request/HeaderFields.ts` | класс, статический | `record()` хранит заголовки обычным объектом с именами в нижнем регистре, где `undefined` отмечает убранный заголовок; `apply()` ставит их в `Headers` и удаляет убранные. | `FluentRequest.headers()`, `FluentRequest.build()`, `Http.extend()`, `Http.prepare()` |
| `src/Contract/HttpRequest.ts` | интерфейсы | `HttpRequest<T, E>` (headers, query, signal, keepalive, timeout, retry, onDownloadProgress, as, schema, then) и `BodyRequest<T, E>` (+ body, onUploadProgress): что разрешено видеть вызывающему коду. | возвращаемые типы `Http.get/post/…` |
| `src/Contract/RequestOptions.ts` | интерфейсы | `RequestOptions` и `BodyRequestOptions`: объект опций с теми же именами, что у методов цепочки. | второй аргумент `Http.get/post/…` |
| `src/Contract/Query.ts` | типы | `QueryValue` и `Query`: что принимает `.query()`. | `query()`, `QueryString` |
| `src/Contract/Payload.ts` | тип | Что принимает `.body()`. | `body()`, `Encoder` |
| `src/Contract/Sender.ts` | интерфейс | `send(url, init, options): Promise<Result>`: единственное, что `FluentRequest` знает о клиенте. | его реализует `Http` |
| `src/Contract/SendOptions.ts` | интерфейс | `{ format?, schema?, timeout?, retry? }`: то, что `.as()`, `.schema()`, `.timeout()` и `.retry()` передают в `send()`. | `FluentRequest.dispatch()`, `Http.send()` |

## Классы

```mermaid
classDiagram
    direction LR

    class Http {
        +send(url, init, options) Promise~Result~
        +get(url, options) HttpRequest
        +post(url, options) BodyRequest
        -request(method, url, options) FluentRequest
    }

    class Sender {
        <<interface>>
        +send(url, init, options) Promise~Result~
    }

    class HttpRequest~T~ {
        <<interface>>
        +headers(headers) HttpRequest
        +query(query) HttpRequest
        +signal(signal) HttpRequest
        +keepalive(enabled) HttpRequest
        +timeout(ms) HttpRequest
        +retry(retry) HttpRequest
        +dedupe(enabled) HttpRequest
        +onDownloadProgress(listener) HttpRequest
        +as(format) HttpRequest
        +schema(schema) HttpRequest
        +then(onFulfilled, onRejected) Promise
    }

    class BodyRequest~T~ {
        <<interface>>
        +body(body) BodyRequest
        +onUploadProgress(listener) BodyRequest
    }

    class FluentRequest~T~ {
        -Sender sender
        -Target target
        -Promise pending
        +headers(headers) FluentRequest
        +query(query) FluentRequest
        +body(body) FluentRequest
        +signal(signal) FluentRequest
        +keepalive(enabled) FluentRequest
        +timeout(ms) FluentRequest
        +retry(retry) FluentRequest
        +onUploadProgress(listener) FluentRequest
        +onDownloadProgress(listener) FluentRequest
        +as(format) FluentRequest
        +schema(schema) FluentRequest
        +then(onFulfilled, onRejected) Promise
        -dispatch() Promise~Result~
        -with(options) FluentRequest
        -url() string
        -init() RequestInit
    }

    class Target {
        <<interface>>
        method: string
        url: string
        options: BodyRequestOptions
    }

    class Encoder {
        +encode(payload)$ body and contentType
        -native(payload)$ boolean
    }

    class QueryString {
        +append(url, query)$ string
        -encode(query)$ string
        -separator(base)$ string
    }

    Sender <|.. Http
    HttpRequest <|-- BodyRequest
    BodyRequest <|.. FluentRequest
    FluentRequest o-- Sender
    FluentRequest *-- Target
    FluentRequest ..> Encoder
    FluentRequest ..> QueryString
    Http ..> FluentRequest : creates
```

## Жизнь запроса

```mermaid
sequenceDiagram
    participant C as caller
    participant H as Http
    participant R as FluentRequest
    participant Q as QueryString
    participant E as Encoder
    participant F as fetch

    C->>H: post('/api/users')
    H->>R: new FluentRequest(this, { method: 'POST', url, options: {} })
    H-->>C: request 1
    C->>R: headers({ Authorization })
    R-->>C: request 2 (new object)
    C->>R: body({ name: 'Alice' })
    R-->>C: request 3 (new object)
    Note over C,R: nothing has been sent yet
    C->>R: await → then()
    R->>R: pending is null → dispatch()
    R->>Q: append(url, query)
    Q-->>R: url
    R->>E: encode(body)
    E-->>R: { body: JSON string, contentType: 'application/json' }
    R->>H: send(url, init, { format, schema, timeout, retry, onUploadProgress, onDownloadProgress })
    H->>F: fetch(url, init)
    F-->>H: Response
    H-->>R: Result
    R-->>C: { data, error }
    Note over R: pending keeps the promise: a second await gets the same Result
```

## По шагам

Что хранит каждое звено для запроса из примера в начале раздела. Имена заголовков получаются в нижнем регистре,
потому что хранятся в объекте `Headers`.

| Вызов | Новый объект? | `target.options` после вызова |
| --- | --- | --- |
| `http.post('/api/users')` | №1 | `{}` |
| `.headers({ Authorization: 'Bearer t' })` | №2 | `{ headers: Headers { authorization: 'Bearer t' } }` |
| `.query({ invite: true })` | №3 | `{ headers: …, query: { invite: true } }` |
| `.body({ name: 'Alice' })` | №4 | `{ headers: …, query: …, body: { name: 'Alice' } }` |

`await` на №4 вызывает `then()`, и тот собирает аргументы для `send()`:

```ts
url  = '/api/users?invite=true'                  // url(): QueryString.append(target.url, options.query)
init = {                                         // init()
    method: 'POST',
    headers: Headers { authorization: 'Bearer t', 'content-type': 'application/json' },
    body: '{"name":"Alice"}',                    // Encoder.encode(options.body)
    signal: null,                                // options.signal ?? null
    keepalive: false,                            // options.keepalive ?? false
}
options = { format: undefined, schema: undefined, timeout: undefined, retry: undefined } // nothing chosen: Content-Type, no limits
```

## Иммутабельные звенья и переиспользование

Каждый метод цепочки вызывает приватный `with(options)`. Он копирует `target.options`, вливает в копию новое
значение и возвращает новый `FluentRequest` с тем же `sender`, методом и URL. Объект, на котором его вызвали, не
меняется.

- `headers()` копирует существующие заголовки в новый `Headers` и ставит новые поверх: заголовок, заданный ещё раз,
  заменяет старое значение, остальные остаются.
- `query()` объединяет старый и новый объект: ключ, заданный ещё раз, заменяет старое значение.
- `body()`, `signal()`, `keepalive()`, `timeout()`, `retry()`, `onUploadProgress()`, `onDownloadProgress()`, `as()`
  и `schema()` заменяют старое значение: `.as('text').as('json')`
  разберёт JSON.

Поэтому подготовленный запрос можно смело использовать как заготовку:

```ts
const users = http.get<User[]>('/api/users').headers({ Authorization: `Bearer ${token}` });

const [first, second] = await Promise.all([users.query({ page: 1 }), users.query({ page: 2 })]);
// два запроса, в обоих токен; сам users не отправлялся и не изменился
```

```mermaid
flowchart LR
    A["users<br/>headers: Authorization"] -->|"query({ page: 1 })"| B["new request<br/>?page=1"]
    A -->|"query({ page: 2 })"| C["new request<br/>?page=2"]
```

Меняется только приватное поле `pending`: это кэш промиса одного конкретного объекта. Новый объект начинает с
`pending = null`, поэтому отправляет свой запрос.

## Отправка на `await` и только один раз

`FluentRequest` это *thenable*: у него есть метод `then()`, и `await` вызывает именно его. Поэтому ничего не
происходит, пока запрос не дождались. `Promise` начал бы работать сразу при создании, ещё до того, как цепочка
добавит заголовки или тело.

```ts
public then(onFulfilled, onRejected) {
    this.pending = this.pending ?? this.dispatch();   // первый вызов: собрать и отправить; дальше: взять готовый
    return this.pending.then(onFulfilled, onRejected);
}
```

- Два `await request` или `Promise.all([request, request])` отправят один запрос и вернут один и тот же `Result`.
- Объект запроса подходит везде, где ждут `PromiseLike`. У него нет `catch()` и `finally()`; если они нужны,
  оберните его в `Promise.resolve(request)`. Нужно это редко, потому что результат никогда не отклоняется.
- `dispatch()` ловит ошибки, брошенные при сборке запроса (сейчас это только тело, которое не может
  сериализовать `JSON.stringify`, например объект со ссылкой на самого себя). Он превращает их в
  `{ data: null, error: HttpError }` со `status: 0` и ошибкой в `cause` и ничего не отправляет. Так объект
  запроса держит обещание `send()`: он никогда не бросает исключений.

## `HttpRequest` и `BodyRequest`: у кого есть `body()`

Оба интерфейса реализует один класс `FluentRequest`. Что можно вызвать, зависит от типа, который вернул метод:

| Метод | Возвращает | `body()` |
| --- | --- | --- |
| `get`, `head` | `HttpRequest<T, E>` | нет, поэтому `http.get(url).body()` не скомпилируется |
| `post`, `put`, `patch`, `delete` | `BodyRequest<T, E>` | есть |

С `onUploadProgress()` то же правило: отправлять есть что только у запроса с телом.

Каждый метод `BodyRequest` снова возвращает `BodyRequest`, поэтому после `.headers()` у POST-запроса по-прежнему
есть `body()`. Интерфейсы называют свой тип явно, а не `this`, потому что `FluentRequest` возвращает новый объект,
а не тот же самый. Во время выполнения метод у GET-запроса всё равно есть: проверку делает только компилятор.
У `head<T = null>` тип по умолчанию `null`, потому что у ответа на HEAD нет тела.

## Объект опций = цепочка

У второго аргумента каждого метода те же имена, что у методов цепочки:

| Опция | То же, что | Тип |
| --- | --- | --- |
| `headers` | `.headers()` | `HeadersInput` (`HeadersInit` или объект, где `undefined` убирает заголовок) |
| `query` | `.query()` | `Query` |
| `signal` | `.signal()` | `AbortSignal` |
| `keepalive` | `.keepalive()` | `boolean` |
| `init` | `.init()` | `FetchInit` (`RequestInit` без метода, тела, заголовков, сигнала и keepalive, с полями `ExtraRequestInit`) |
| `as` | `.as()` | `Format` |
| `schema` | `.schema()` | `StandardSchema` |
| `timeout` | `.timeout()` | `number` |
| `retry` | `.retry()` (плагин retry) | `Retry` (`number \| RetryOptions`) |
| `onDownloadProgress` | `.onDownloadProgress()` | `ProgressListener` |
| `onUploadProgress` (только post, put, patch, delete) | `.onUploadProgress()` | `ProgressListener` |
| `body` (только post, put, patch, delete) | `.body()` | `Payload` |

`Http.request()` кладёт объект опций в `target.options` первого `FluentRequest`. Методы цепочки, вызванные потом,
вливаются в него по правилам выше, так что оба стиля можно смешивать: `http.get(url, { headers }).query({ page: 2 })`.

Одно отличие: `as` и `schema` в объекте опций в рантайме работают так же, но тип `data` не меняют. TypeScript
выводит тип только из вызова: если тип важен, пишите `.as('csv')` или `.schema(User)` в цепочке.

## `Encoder`: как отправляется `body()`

`Encoder.encode(payload)` возвращает `{ body, contentType }`. `FluentRequest.init()` кладёт `body` в `RequestInit`
и ставит `Content-Type` равным `contentType`, только если тот не `null` и вызывающий код не задал Content-Type сам.

| Что передали в `body()` | Что отправит `fetch` | Content-Type |
| --- | --- | --- |
| `null` или `body()` не вызывали | без тела | не ставится |
| строку | строку | `text/plain;charset=UTF-8`, ставит `fetch` |
| `FormData` | multipart | `multipart/form-data; boundary=…`, ставит `fetch` |
| `URLSearchParams` | `a=1&b=2` | `application/x-www-form-urlencoded;charset=UTF-8`, ставит `fetch` |
| `Blob` / `File` | байты | `type` у Blob, ставит `fetch` |
| `ArrayBuffer`, типизированный массив, `DataView` | байты | не ставится |
| `ReadableStream` | поток, с `duplex: 'half'` (`fetch` в Node и Chromium требует его); отправляется один раз, без повторов | не ставится |
| любой другой объект, массив, число, boolean | `JSON.stringify(value)` | `application/json` |
| объект, который `JSON.stringify` не осилит | ничего не отправляется | результат это `HttpError`, см. выше |

Нативные тела передаются как есть специально. Для `FormData` boundary знает только `fetch`, поэтому Content-Type,
поставленный руками, сломал бы запрос.

## `QueryString`: как `query()` попадает в URL

`QueryString.append(url, query)` работает со строкой URL, поэтому относительные URL (`/api/users`) тоже работают.

| URL | `query` | Результат |
| --- | --- | --- |
| `/api/users` | `{ page: 2 }` | `/api/users?page=2` |
| `/api/users?sort=name` | `{ page: 2 }` | `/api/users?sort=name&page=2` |
| `/api/users` | `{ tags: ['a', 'b'] }` | `/api/users?tags=a&tags=b` |
| `/api/users` | `{ a: null, b: undefined, c: 1 }` | `/api/users?c=1` |
| `/api/users` | `{ n: 0, active: false, q: '' }` | `/api/users?n=0&active=false&q=` |
| `/search` | `{ q: 'a&b' }` | `/search?q=a%26b` |
| `/page#top` | `{ x: 1 }` | `/page?x=1#top` |
| `/api/users?` | `{ page: 1 }` | `/api/users?page=1` |
| `/api/items&` | `{ page: 1 }` | `/api/items&?page=1` (без `?` знак `&` это часть пути) |
| `/api/users` | `{ a: null }` | `/api/users` (без изменений) |

Выбрасываются только `null` и `undefined`. `0`, `false` и `''` это настоящие значения, и они остаются. Значения
кодирует `URLSearchParams`, поэтому пробел становится `+`.

## Зачем `Sender`

`FluentRequest` не импортирует `Http` и не вызывает `fetch`. Он получает `Sender`, интерфейс с одним методом
`send(url, init, options)`, который реализует `Http`. Так зависимость идёт в одну сторону (`Http` → `FluentRequest`), а в
unit-тестах вместо отправителя можно передать `vi.fn()` и посмотреть ровно те `url`, `init` и `options`, которые собрал
запрос. На этапе с транспортом (XHR для прогресса отправки) он подключится за этим же интерфейсом.

## Как убрать заголовок

`.headers({ Authorization: undefined })` убирает заголовок, даже тот, что клиент задаёт для каждого запроса: публичный
адрес API, чей клиент несёт токен, запрос к другому сервису через тот же клиент. `Headers` умеет хранить только
значение, поэтому `FluentRequest` хранит заголовки обычным объектом с именами в нижнем регистре
(`HeaderFields.record()`): `undefined` в нём остаётся. `build()` отправляет только заголовки со значением;
`Http.prepare()` кладёт заголовки клиента под заголовки запроса и затем удаляет имена, которые запрос задал как
`undefined` (`HeaderFields.apply()`).

```ts
const api = http.extend({ headers: { Authorization: `Bearer ${token}` } });

await api.get('/public/stats').headers({ Authorization: undefined }); // уходит без Authorization
await api.get('/public/stats', { headers: { authorization: undefined } }); // то же самое, регистр любой
```

## `unwrap()`: данные или throw

`await request` никогда не отклоняется. Код, который отдаёт ошибки одному обработчику (loader маршрута, TanStack Query,
SWR), просит throw через `.unwrap()`: он ждёт запрос, бросает его `HttpError` (или `ValidationError`), а иначе возвращает
только данные с типом `T` без `null` ([ADR 0028](../../adr/ru/0028-request-dx.md)).

```ts
useQuery({ queryKey: ['user', id], queryFn: () => http.get<User>(`/api/users/${id}`).unwrap() });
```

## Поля `fetch`, которые добавляет среда: `ExtraRequestInit`

Типы DOM знают только стандартные поля `RequestInit`. Объявите поля своей среды или фреймворка один раз, и `.init()` и
`init` клиента их примут:

```ts
declare module '@metapraxis/jext-http' {
    interface ExtraRequestInit {
        dispatcher?: import('undici').Dispatcher; // Node: прокси или пул соединений
        next?: { revalidate?: number | false; tags?: string[] }; // Next.js
    }
}

await http.get('/api/posts').init({ next: { revalidate: 60 } });
```

## Где это протестировано

| Что | Тесты |
| --- | --- |
| `FluentRequest` | `tests/Unit/Request/FluentRequest/`, с заглушкой `Sender`: ленивость, одна отправка, слияние, кодирование, иммутабельность, переиспользование, опции = цепочка, тело, которое нельзя собрать, `as` и `schema` (что доходит до `send()` и выведенные типы) |
| `Encoder` | `tests/Unit/Request/Encoder/` |
| `QueryString` | `tests/Unit/Request/QueryString/` (таблица выше) |
| методы `Http` | `tests/Unit/Http/Http.request.method`, `Http.get.*`, `Http.post.*`, `Http.get.body.forbidden` (проверка на этапе компиляции) |
| по сети | `tests/Integration/Http/Http.post.json`, `Http.get.query`, `Http.put.form-data`, `Http.patch.urlencoded`, `Http.delete`, `Http.delete.json`, `Http.get.aborted` (локальный сервер возвращает то, что получил) |
