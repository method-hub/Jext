# Хуки и dedupe: `hooks`, `.dedupe()`

[English version](../en/hooks.md)

Клиент может вызывать функции вокруг каждого запроса и может позволить одинаковым запросам, отправленным в один
момент, получить один общий ответ ([ADR 0010](../../adr/ru/0010-hooks-and-dedupe.md); ключ и отмена после
заголовков: [ADR 0020](../../adr/ru/0020-isolation-and-cancellation.md)).

```ts
const api = http.extend({
    baseUrl: 'https://api.example.com',
    use: [dedupe, hooks], // import { dedupe } from '@metapraxis/jext-http/dedupe', hooks из '…/hooks'
    dedupe: true, // одинаковые GET и HEAD в полёте делят один запрос
    hooks: {
        beforeRequest: [
            async ({ url, init }) => {
                const headers = new Headers(init.headers);
                headers.set('Authorization', `Bearer ${await auth.token()}`);
                return { url, init: { ...init, headers } };
            },
        ],
        afterResponse: [(response) => void metrics.count(response.status)], // ничего не вернул: ответ тот же
    },
});

await Promise.all([api.get('/me'), api.get('/me')]); // в сеть уходит один запрос
await api.get('/api/users').dedupe(); // или для одного запроса
```

Хуки приходят с плагином `hooks` ([ADR 0025](../../adr/ru/0025-hooks-plugin.md)), dedupe с плагином `dedupe`
([Плагины](plugins.md)). Без них `hooks` и `.dedupe()` нет в типах, а `hooks: {…}` или `dedupe: true` из JavaScript
дают `HttpError('No plugin adds "hooks": …')` (или `"dedupe"`) ещё до отправки.

## Файлы и что делает каждый

| Файл | Что это | Что делает | Кто использует |
| --- | --- | --- | --- |
| `src/Contract/Hooks.ts` | интерфейсы, типы | `Outgoing { url, init }`, `BeforeRequest`, `AfterResponse`, `Hooks { beforeRequest?, afterResponse? }` | `ClientOptions`, `HookRunner` |
| `plugins/hooks.ts` | плагин | `hook(hooks, request, send)` вызывает `HookRunner.run()` | `Kit.part('hook')` |
| `src/Delivery/HookRunner.ts` | класс, плагин | `run(hooks, request, send)` вызывает хуки `beforeRequest` каждого `extend()` (сначала самые старые), `send` и хуки `afterResponse`, объединяя слои один раз на клиента, при его первом запросе; хук, который вернул значение сразу, не ждёт `await`; упавший хук превращается в `HttpError` | плагин hooks |
| `plugins/dedupe.ts` | плагин | `share()` даёт каждому клиенту свой `Inflight` | `Kit.share()` |
| `src/Contract/Sharing.ts` | интерфейс | `share(request, options, run)`: выполняет запрос отдельно или присоединяет к такому же | `Http` |
| `src/Delivery/Inflight.ts` | класс | `share()` решает, можно ли делить запрос, и добавляет `timeout` и `retry` в ключ; запросы в полёте по ключу; присоединяет вызывающий код, каждому отдаёт `clone()`, отменяет, когда ушли все | `Http`, через `Sharing` |
| `src/Contract/DeliveryOptions.ts` | интерфейс | получил `dedupe?: boolean`, поэтому он есть в `ClientOptions`, `SendOptions` и `RequestOptions` | `Http.send()` |
| `src/Contract/ClientOptions.ts` | интерфейс | получил `hooks?: Installed<'hooks', F, Hooks>` | `Http.extend()`, который хранит по одному `Hooks` на каждый `extend()` |
| `src/Request/FluentRequest.ts` | класс | `.dedupe(enabled = true)` | вызывающий код |

## Классы

```mermaid
classDiagram
    direction LR

    class Http {
        -ClientOptions defaults
        -Hooks[] hooks
        -Sharing sharing
        +extend(options) Http
        +send(url, init, options) Promise~Result~
        -deliver(url, init, options) Promise~Response~
        -hooked(outgoing, send) Promise~Response~
        -prepare(url, init) Outgoing
        -transmit(request, options) Promise~Response~
    }

    class HookRunner {
        -WeakMap built$
        -BeforeRequest[] before
        -AfterResponse[] after
        +run(hooks, request, send)$ Promise~Response~
        -of(hooks)$ HookRunner
        +request(request) Promise~Outgoing~
        +response(response, request) Promise~Response~
    }

    class Inflight {
        -Map entries
        +key(url, init)$ string
        +clear() void
        +send(key, signal, start) Promise~Response~
        -open(key, start) Entry
        -answer(key, entry, response) void
        -leave(key, entry, waiter) void
        -close(key, entry) void
        -release(entry, settle)$ void
    }

    class Hooks {
        <<interface>>
        beforeRequest: BeforeRequest[]
        afterResponse: AfterResponse[]
    }

    class Outgoing {
        <<interface>>
        url: string or Request
        init: RequestInit
    }

    Http o-- Hooks : one per extend()
    Http ..> Kit : hook(), the hooks plugin
    Kit ..> HookRunner
    Http o-- Sharing : Inflight, from the dedupe plugin
    Sharing <|.. Inflight
    HookRunner ..> Hooks
    HookRunner ..> Outgoing
    Http ..> Delivery : every attempt
    Inflight ..> Delivery : start() of the first caller
```

## Где хуки и dedupe стоят в `send()`

```mermaid
flowchart LR
    A["send(url, init, options)"] --> P["prepare()<br/>baseUrl, client headers"]
    P --> H{"the client has hooks?"}
    H -->|"yes: Kit.part('hook')"| B["HookRunner.run()<br/>beforeRequest hooks"]
    H -->|"no: Http.hook()<br/>skips both hook steps"| S
    B --> S{"a sharing installed?<br/>Inflight.share() with dedupe on:<br/>GET or HEAD, string URL,<br/>no progress"}
    S -->|yes| I["Inflight.send()<br/>join or start"]
    S -->|no| D["Delivery.send() or the retry plugin<br/>transport, timeout, retry"]
    I --> D
    D -->|hooks| R["HookRunner.response()<br/>afterResponse hooks"]
    D -->|no hooks| C
    R --> C["status check, chain or .as(),<br/>.schema()"]
    C --> Res["{ data, error }"]
```

Клиент без хуков обходит их целиком: `Http.hooked()` видит пустой список и сразу отдаёт запрос в `transmit()`, поэтому
простому клиенту не нужен плагин и не нужны `await` шагов хуков (Performance-тесты,
[HTTP-NFR-03](../../spec/ru/quality/HTTP-NFR-03.md)). С хуками `Kit.part('hook')` отдаёт запрос плагину, и `HookRunner.run()`
выполняет оба шага вокруг `transmit()`. Он объединяет хуки всех `extend()` один раз на клиента, при первом
запросе (`HookRunner.of()`, `WeakMap` по списку слоёв, который клиент не меняет; хук, добавленный в слой позже, не
вызывается), и ждёт только хук, который вернул промис (из любого realm): каждый `await` это ещё один оборот цикла событий. `Http.exchange()` (соединение `http.sse()` или `http.ndjson()`) идёт через тот
же `Http.hooked()`.

## Хуки

| | `beforeRequest` | `afterResponse` |
| --- | --- | --- |
| получает | `Outgoing { url, init }` после `baseUrl` и заголовков клиента | ответ и отправленный `Outgoing` |
| возвращает | новый `Outgoing` или ничего, чтобы оставить как есть | другой `Response` или ничего, чтобы оставить как есть; тело заменённого ответа отменяется, и его соединение освобождается |
| асинхронный | да | да |
| когда | один раз на запрос (не на каждый повтор), один раз на каждое соединение `http.sse()` | один раз, с последним ответом после повторов; у общего запроса для каждого вызывающего кода, на его копии |
| порядок | порядок массива; хуки родительского клиента первыми | так же |
| ошибка | `send()` возвращает `HttpError('A beforeRequest hook failed')`, статус `0`, `cause` = ошибка; ничего не отправляется | `send()` возвращает `HttpError('An afterResponse hook failed')` со статусом и ответом |

Хуки задаются только у клиента: `extend({ hooks })`. `extend()` добавляет их в конец, поэтому клиент, созданный из
`api`, вызывает хуки `api`, а потом свои. Клиент читает свои хуки один раз, при первом запросе: новый хук добавляют
через `extend()`, а не в уже переданный массив. Объект `Request`, переданный в `send()`, попадает в хуки как `url`, вместе с
`init`, переданным рядом.

Обновление истёкшего токена это хук `afterResponse`, который отправляет запрос ещё раз:

```ts
const api = http.extend({
    hooks: {
        afterResponse: [
            async (response, { url, init }) => {
                if (response.status !== 401) {
                    return response;
                }

                const headers = new Headers(init.headers);
                headers.set('Authorization', `Bearer ${await auth.refresh()}`);
                return fetch(url, { ...init, headers }); // новый ответ разбирается как обычно
            },
        ],
    },
});
```

## Dedupe: как это работает

```mermaid
sequenceDiagram
    participant A as caller A
    participant B as caller B
    participant I as Inflight
    participant D as Delivery

    A->>I: send(key, signalA, start)
    I->>I: no entry: new AbortController, waiters = {A}
    I->>D: start(entry signal)
    B->>I: send(key, signalB, start)
    I->>I: entry found: waiters = {A, B}
    D-->>I: Response (headers)
    I->>I: the entry is removed
    I-->>A: response.clone()
    I-->>B: response.clone()
    Note over A,B: each decodes its own copy: .as('text'), .schema(User), afterResponse
    I->>I: reads the shared body to its end
    I->>I: release(): stops listening to signalA and signalB
```

1. `Http` отдаёт каждый запрос общему доступу, когда его поставил плагин (dedupe, cache: [Кэш](cache.md#цепочка-sharing)).
   `Inflight.share()` пропускает запрос, только если `dedupe` включён (у самого запроса или у клиента), метод GET или
   HEAD, URL это строка и нет слушателя прогресса; любой другой запрос идёт дальше отдельно, с `dedupe: false`.
2. `Inflight.key()` это метод, URL, заголовки и настройки `fetch`, от которых зависит ответ: `credentials`, `mode`,
   `cache` и `redirect`. `Headers` приводит имена к нижнему регистру и сортирует их, поэтому порядок и регистр не
   важны. Ключ берётся после хуков `beforeRequest`, поэтому видит итоговые заголовки. Запрос с cookie
   (`credentials: 'include'`) и запрос без них никогда не делят ответ.
3. Если записи по ключу нет, `open()` создаёт `AbortController` и вызывает `start(signal)`, то есть `Delivery.send()`
   с этим сигналом вместо сигнала вызывающего кода. Если запись есть, вызывающий код присоединяется к ней.
4. Когда приходит ответ, `answer()` удаляет запись и отдаёт каждому из `waiters` свой `response.clone()`: тело можно
   прочитать только один раз. Потом он сам дочитывает общее тело до конца (`body.pipeTo(new WritableStream())`), чтобы
   копии не держали его в памяти, и только тогда `release()` перестаёт слушать сигналы вызывающих. Если запрос упал,
   все получают ошибку и тоже отпускаются.
5. До этого момента вызывающий может уйти. `leave()` убирает его из `waiters`; до заголовков его ожидание отклоняется
   с причиной его сигнала. После заголовков копия у него уже есть: `Http.success()` проверяет его сигнал после
   декодирования тела (`signal.throwIfAborted()`), и он получает `HttpError` с `AbortError` в `cause`, как и без
   dedupe. Когда уходит последний, до заголовков или после, общий запрос отменяется: никто не качает тело, которое
   никто не читает.
6. Следующий запрос снова идёт в сеть: это не кэш. Хранит ответы плагин cache: [Кэш](cache.md). `clear()` забывает
   запросы в полёте, и запрос после него начинает новый; плагин cache вызывает его через `api.clearCache()`.

## Что делится, а что нет

| Случай | Результат |
| --- | --- |
| два одинаковых GET с `.dedupe()` в один момент | один запрос в сеть, два результата |
| тот же GET после того, как первый уже получил ответ | новый запрос |
| разные заголовки или query | отдельные запросы |
| разные `credentials`, `mode`, `cache` или `redirect` у `fetch` | отдельные запросы |
| POST, PUT, PATCH, DELETE | никогда не делятся |
| запрос с `onDownloadProgress` или `onUploadProgress` | никогда не делится: его слушателю нужна своя передача |
| объект `Request`, переданный в `send()` | никогда не делится |
| один вызывающий код отменил свой сигнал | только он получает `HttpError` со статусом `0`; для остальных запрос продолжается |
| один вызывающий код отменил сигнал после заголовков, пока идёт тело | только он получает `HttpError` с `AbortError` в `cause`; остальные получают тело |
| отменили все | общий запрос отменяется и удаляется; следующий вызывающий код начинает новый |
| единственный вызывающий код отменил сигнал после заголовков | загрузка тоже отменяется |
| общий запрос упал | все получают одну и ту же ошибку |
| разные `.timeout()` или `.retry()` | отдельные запросы: каждый получает свой таймаут и свои повторы |
| `extend({ dedupe: true })` и `.dedupe(false)` | этот один запрос не делится |
| два клиента, созданные `extend()` | у каждого свой `Inflight`: между ними ничего не делится |

## По шагам

Два компонента запрашивают `/me` у клиента `extend({ dedupe: true, hooks: { beforeRequest: [sign] } })`:

| Шаг | Что происходит |
| --- | --- |
| 1 | A: `prepare()`, `sign` добавляет `Authorization`, `Inflight.share()` пропускает запрос, ключ `GET https://…/me [["authorization","Bearer t"]]` |
| 2 | A: записи нет, `Delivery.send()` стартует с сигналом записи |
| 3 | B: те же шаги, тот же ключ: B присоединяется, `waiters = {A, B}` |
| 4 | приходит ответ: запись удаляется, A и B получают каждый свой `clone()`, `Inflight` дочитывает общее тело и отпускает их |
| 5 | каждый вызывает `afterResponse` на своей копии, потом цепочку: два `{ data, error: null }` |

## Где это протестировано

| Что | Тесты |
| --- | --- |
| `HookRunner` | `tests/Unit/Delivery/HookRunner/`: без хуков, порядок, хук ничего не вернул, асинхронный, ошибка, отклонённый промис и остановка следующих хуков, новый ответ, аргументы, `afterResponse` с ошибкой, `run`: сначала хуки старшего клиента, отправляется запрос, который вернули хуки, слои с синхронными, асинхронными и молчащими хуками, хуки объединяются один раз; промис из другого realm; `Kit.part.plugin`, `Kit.part.missing`, `Feature/Http/Http.hooks.missing` |
| `Inflight` | `tests/Unit/Delivery/Inflight/`: `share` делит GET с включённым `dedupe` и выполняет отдельно GET без него, POST, `Request` и запрос со слушателем; ключ не зависит от порядка и регистра, различается по методу, заголовку, URL, `credentials`, `mode`, `cache` и `redirect`; общий запрос, другие ключи, один за другим, упавший запрос, отменил один, отменили все, новый запрос после этого, отменён заранее, один из двух отменил после заголовков, единственный отменил после заголовков, сигналы отпущены после тела, `clear()` и следующий sharing |
| фасад | `tests/Unit/Http/Http.get.dedupe.*`, `Http.post.dedupe`, `Http.extend.dedupe.*`, `Http.send.hooks.*`, `Http.extend.hooks.*`: общий запрос, выключено, разные заголовки, POST, прогресс, отмена одного, настройка клиента и `.dedupe(false)`, хуки меняют запрос и ответ, упавшие хуки, хуки один раз при повторах, порядок родителя и потомка, родитель не меняется |
| объект запроса | `FluentRequest.dedupe`, `.off`, `.immutable`, `.options` |
| `http` против локального сервера | `tests/Feature/Http/Http.dedupe` (`.as('text')` и `.schema()` на одном ответе), `.dedupe.abort.after-headers` (отмена в `afterResponse`, пока идёт тело), `.dedupe.credentials` (с cookie и без: два запроса), `Http.hooks.refresh` (401, новый токен, повторная отправка) |
| по сети | `tests/Integration/Http/Http.get.dedupe` (три запроса, одно обращение), `Http.get.hooks` (токен доходит до сервера) |
