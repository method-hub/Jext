# Хуки и dedupe: `hooks`, `.dedupe()`

[English version](../en/hooks.md)

Клиент может вызывать функции вокруг каждого запроса и может позволить одинаковым запросам, отправленным в один
момент, получить один общий ответ ([ADR 0010](../../adr/ru/0010-hooks-and-dedupe.md)).

```ts
const api = http.extend({
    baseUrl: 'https://api.example.com',
    use: [dedupe], // плагин dedupe: import { dedupe } from '@metapraxis/jext-http/dedupe'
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

Хуки есть в ядре; dedupe приходит с плагином `dedupe` ([Плагины](plugins.md)). Без него `.dedupe()` нет в типах, а
`dedupe: true` из JavaScript даёт `HttpError('No plugin adds "dedupe": …')` ещё до отправки.

## Файлы и что делает каждый

| Файл | Что это | Что делает | Кто использует |
| --- | --- | --- | --- |
| `src/Contract/Hooks.ts` | интерфейсы, типы | `Outgoing { url, init }`, `BeforeRequest`, `AfterResponse`, `Hooks { beforeRequest?, afterResponse? }` | `ClientOptions`, `HookRunner` |
| `src/Delivery/HookRunner.ts` | класс | Вызывает хуки по порядку; `concat()` объединяет хуки двух клиентов; `idle()` говорит, что хуков нет, и `Http` их пропускает; упавший хук превращается в `HttpError` | `Http` |
| `plugins/dedupe.ts` | плагин | `share()` даёт каждому клиенту свой `Inflight` | `Kit.share()` |
| `src/Contract/Sharing.ts` | интерфейс | `share(request, options, run)`: выполняет запрос отдельно или присоединяет к такому же | `Http` |
| `src/Delivery/Inflight.ts` | класс | `share()` решает, можно ли делить запрос; запросы в полёте по ключу; присоединяет вызывающий код, каждому отдаёт `clone()`, отменяет, когда ушли все | `Http`, через `Sharing` |
| `src/Contract/DeliveryOptions.ts` | интерфейс | получил `dedupe?: boolean`, поэтому он есть в `ClientOptions`, `SendOptions` и `RequestOptions` | `Http.send()` |
| `src/Contract/ClientOptions.ts` | интерфейс | получил `hooks?: Hooks` | `Http.extend()` |
| `src/Request/FluentRequest.ts` | класс | `.dedupe(enabled = true)` | вызывающий код |

## Классы

```mermaid
classDiagram
    direction LR

    class Http {
        -ClientOptions defaults
        -HookRunner hooks
        -Sharing sharing
        +extend(options) Http
        +send(url, init, options) Promise~Result~
        -deliver(url, init, options) Promise~Response~
        -hook(outgoing, options) Promise~Response~
        -prepare(url, init) Outgoing
        -transmit(request, options) Promise~Response~
    }

    class HookRunner {
        -BeforeRequest[] before
        -AfterResponse[] after
        +concat(hooks) Hooks
        +idle() boolean
        +request(request) Promise~Outgoing~
        +response(response, request) Promise~Response~
    }

    class Inflight {
        -Map entries
        +key(url, init)$ string
        +send(key, signal, start) Promise~Response~
        -open(key, start) Entry
        -wait(key, entry, signal) Promise~Response~
        -close(key, entry) void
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

    Http o-- HookRunner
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
    P --> H{"HookRunner.idle()?"}
    H -->|no| B["HookRunner.request()<br/>beforeRequest hooks"]
    H -->|"yes: Http.deliver()<br/>skips both hook steps"| S
    B --> S{"a sharing installed?<br/>Inflight.share() with dedupe on:<br/>GET or HEAD, string URL,<br/>no progress"}
    S -->|yes| I["Inflight.send()<br/>join or start"]
    S -->|no| D["Delivery.send()<br/>transport, timeout, retry"]
    I --> D
    D -->|hooks| R["HookRunner.response()<br/>afterResponse hooks"]
    D -->|no hooks| C
    R --> C["status check, chain or .as(),<br/>.schema()"]
    C --> Res["{ data, error }"]
```

Клиент без хуков обходит `HookRunner` целиком: `Http.deliver()` спрашивает `HookRunner.idle()` и сразу отдаёт запрос
в `transmit()`, поэтому два `await` шагов хуков ничего не стоят простому клиенту (Performance-тесты,
[HTTP-NFR-03](../../spec/ru/quality/HTTP-NFR-03.md)). Если есть хотя бы один хук, оба шага выполняет `Http.hook()`.

## Хуки

| | `beforeRequest` | `afterResponse` |
| --- | --- | --- |
| получает | `Outgoing { url, init }` после `baseUrl` и заголовков клиента | ответ и отправленный `Outgoing` |
| возвращает | новый `Outgoing` или ничего, чтобы оставить как есть | другой `Response` или ничего, чтобы оставить как есть |
| асинхронный | да | да |
| когда | один раз на запрос (не на каждый повтор), один раз на каждое соединение `http.sse()` | один раз, с последним ответом после повторов; у общего запроса для каждого вызывающего кода, на его копии |
| порядок | порядок массива; хуки родительского клиента первыми | так же |
| ошибка | `send()` возвращает `HttpError('A beforeRequest hook failed')`, статус `0`, `cause` = ошибка; ничего не отправляется | `send()` возвращает `HttpError('An afterResponse hook failed')` со статусом и ответом |

Хуки задаются только у клиента: `extend({ hooks })`. `extend()` добавляет их в конец, поэтому клиент, созданный из
`api`, вызывает хуки `api`, а потом свои. Объект `Request`, переданный в `send()`, попадает в хуки как `url`, вместе с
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
    I->>I: no entry: new AbortController, waiting = 1
    I->>D: start(entry signal)
    B->>I: send(key, signalB, start)
    I->>I: entry found: waiting = 2
    D-->>I: Response
    I->>I: the entry is removed
    I-->>A: response.clone()
    I-->>B: response.clone()
    Note over A,B: each decodes its own copy: .as('text'), .schema(User), afterResponse
```

1. `Http` отдаёт каждый запрос общему доступу, когда его поставил плагин (dedupe, cache: [Кэш](cache.md#цепочка-sharing)).
   `Inflight.share()` пропускает запрос, только если `dedupe` включён (у самого запроса или у клиента), метод GET или
   HEAD, URL это строка и нет слушателя прогресса; любой другой запрос идёт дальше отдельно, с `dedupe: false`.
2. `Inflight.key()` это метод, URL и заголовки. `Headers` приводит имена к нижнему регистру и сортирует их, поэтому
   порядок и регистр не важны. Ключ берётся после хуков `beforeRequest`, поэтому видит итоговые заголовки.
3. Если записи по ключу нет, `open()` создаёт `AbortController` и вызывает `start(signal)`, то есть `Delivery.send()`
   с этим сигналом вместо сигнала вызывающего кода. Если запись есть, вызывающий код присоединяется к ней.
4. Все ждут один и тот же промис и получают `response.clone()`: тело можно прочитать только один раз, а исходный
   ответ никто не читает.
5. Когда ответ пришёл или запрос упал, запись удаляется. Следующий запрос снова идёт в сеть: это не кэш. Хранит ответы плагин cache: [Кэш](cache.md).

## Что делится, а что нет

| Случай | Результат |
| --- | --- |
| два одинаковых GET с `.dedupe()` в один момент | один запрос в сеть, два результата |
| тот же GET после того, как первый уже получил ответ | новый запрос |
| разные заголовки или query | отдельные запросы |
| POST, PUT, PATCH, DELETE | никогда не делятся |
| запрос с `onDownloadProgress` или `onUploadProgress` | никогда не делится: его слушателю нужна своя передача |
| объект `Request`, переданный в `send()` | никогда не делится |
| один вызывающий код отменил свой сигнал | только он получает `HttpError` со статусом `0`; для остальных запрос продолжается |
| отменили все | общий запрос отменяется и удаляется; следующий вызывающий код начинает новый |
| общий запрос упал | все получают одну и ту же ошибку |
| разные `.timeout()` или `.retry()` | общим запросом управляют настройки первого |
| `extend({ dedupe: true })` и `.dedupe(false)` | этот один запрос не делится |
| два клиента, созданные `extend()` | у каждого свой `Inflight`: между ними ничего не делится |

## По шагам

Два компонента запрашивают `/me` у клиента `extend({ dedupe: true, hooks: { beforeRequest: [sign] } })`:

| Шаг | Что происходит |
| --- | --- |
| 1 | A: `prepare()`, `sign` добавляет `Authorization`, `Inflight.share()` пропускает запрос, ключ `GET https://…/me [["authorization","Bearer t"]]` |
| 2 | A: записи нет, `Delivery.send()` стартует с сигналом записи |
| 3 | B: те же шаги, тот же ключ: B присоединяется, `waiting = 2` |
| 4 | приходит ответ: запись удаляется, A и B получают каждый свой `clone()` |
| 5 | каждый вызывает `afterResponse` на своей копии, потом цепочку: два `{ data, error: null }` |

## Где это протестировано

| Что | Тесты |
| --- | --- |
| `HookRunner` | `tests/Unit/Delivery/HookRunner/`: без хуков, порядок, хук ничего не вернул, асинхронный, ошибка, отклонённый промис и остановка следующих хуков, новый ответ, аргументы, `afterResponse` с ошибкой, `concat`, `idle` с хуками и без |
| `Inflight` | `tests/Unit/Delivery/Inflight/`: `share` делит GET с включённым `dedupe` и выполняет отдельно GET без него, POST, `Request` и запрос со слушателем; ключ не зависит от порядка и регистра, различается по методу, заголовку и URL; общий запрос, другие ключи, один за другим, упавший запрос, отменил один, отменили все, новый запрос после этого, отменён заранее |
| фасад | `tests/Unit/Http/Http.get.dedupe.*`, `Http.post.dedupe`, `Http.extend.dedupe.*`, `Http.send.hooks.*`, `Http.extend.hooks.*`: общий запрос, выключено, разные заголовки, POST, прогресс, отмена одного, настройка клиента и `.dedupe(false)`, хуки меняют запрос и ответ, упавшие хуки, хуки один раз при повторах, порядок родителя и потомка, родитель не меняется |
| объект запроса | `FluentRequest.dedupe`, `.off`, `.immutable`, `.options` |
| `http` против локального сервера | `tests/Feature/Http/Http.dedupe` (`.as('text')` и `.schema()` на одном ответе), `Http.hooks.refresh` (401, новый токен, повторная отправка) |
| по сети | `tests/Integration/Http/Http.get.dedupe` (три запроса, одно обращение), `Http.get.hooks` (токен доходит до сервера) |
