# Потоки: `http.sse()` и `http.ndjson()`

[English version](../en/streams.md)

`http.sse(url)` возвращает поток событий сервера (`text/event-stream`), который читают через `for await`. Запрос идёт
через `fetch`, а не через `EventSource`, поэтому это может быть POST с телом и любыми заголовками, что нужно для
LLM API ([ADR 0009](../../adr/ru/0009-server-events.md)). `http.sse()` приходит с плагином `sse`
([Плагины](plugins.md)): без него метода нет в типах, а вызов из JavaScript бросает
`HttpError('No plugin adds "sse": …')`.

```ts
import { sse } from '@metapraxis/jext-http/sse';

const http = base.extend({ use: [sse] });

for await (const event of http.sse('/api/feed').reconnect()) {
    console.log(event.event, event.data, event.id); // data это строка
}

for await (const { data } of http
    .sse('/api/chat')
    .headers({ Authorization: `Bearer ${token}` })
    .body({ prompt }) // с телом это POST
    .json<{ delta: string }>()) {
    answer.textContent += data.delta;
}
```

## Почему не `EventSource` и почему не `send()`

| | `EventSource` | `http.send()` + `SseParser` | `http.sse()` |
| --- | --- | --- | --- |
| метод и тело | только GET, без тела | любые | GET или POST, любое тело |
| заголовки (`Authorization`) | нет | да | да |
| переподключение, `Last-Event-ID` | да | нет | `.reconnect()` |
| `data` как JSON | нет | нет | `.json<T>()` |
| `baseUrl`, `headers`, `hooks` клиента | нет | да | да |

`send()` с SSE-ответом работает как раньше и отдаёт `AsyncIterable<ServerEvent>` в `data`; `http.sse()` добавляет
переподключения, JSON и более короткий цикл.

## Файлы и что делает каждый

| Файл | Что это | Что делает | Кто использует |
| --- | --- | --- | --- |
| `src/Contract/StreamRequest.ts` | интерфейс | Поток глазами вызывающего кода: `method`, `headers`, `query`, `body`, `signal`, `reconnect`, `json` и `AsyncIterable<ServerEvent<T>>` | его возвращает `Http.sse()` |
| `src/Contract/StreamOptions.ts` | интерфейс | Объект опций `http.sse(url, options)`, имена как у цепочки | `EventStream` |
| `src/Contract/EventCursor.ts` | интерфейс | `EventCursor { id, retry }`: последний id события и `retry:` потока, общие для всех его соединений | `SseParser.events()`, `Reconnection` |
| `src/Contract/Reconnect.ts` | интерфейс, тип | `ReconnectOptions { retries?, delay? }` и `Reconnect = number \| ReconnectOptions` | `.reconnect()`, `Reconnection` |
| `src/Contract/Streamer.ts` | интерфейс | `stream(url, init, settings)`: то, что открывает поток; `StreamSettings { reconnect?, json? }` | его вызывает `EventStream`, реализует `Subscription` |
| `src/Contract/ServerEvent.ts` | интерфейс | `ServerEvent<T = string> { event, data: T, id, retry }` | `SseParser`, `Http`, вызывающий код |
| `src/Request/EventStream.ts` | класс | Объект потока: ленивый и иммутабельный; `[Symbol.asyncIterator]()` собирает URL и `RequestInit` через `StreamInit` и обращается к `Streamer` | `Http.sse()` |
| `plugins/sse.ts` | плагин | Добавляет `SseParser` (ранг 100) и `open()`: `new EventStream(new Subscription(kernel), url, options)` | `Kit.part('open')` |
| `src/Http.ts` | класс | `sse()` просит у `Kit.part('open')` поток; `exchange()` отправляет одно соединение через `baseUrl`, заголовки клиента и хуки; `failure()` собирает `HttpError` для статуса ошибки | вызывающий код, `Subscription` |
| `src/Contract/Kernel.ts` | интерфейс | `exchange()` и `failure()`: что плагин может попросить у клиента | `Subscription` |
| `src/Delivery/Subscription.ts` | класс | `stream()` открывает соединения, проверяет ответ, разбирает `data`, переподключается | `EventStream` |
| `src/Delivery/Reconnection.ts` | класс | Состояние переподключений одного цикла: последний id, пауза, число переподключений подряд | `Subscription.stream()` |
| `src/Parsers/SseParser.ts` | класс | Делит тело на события (не изменился) | `Subscription.stream()` |

## Классы

```mermaid
classDiagram
    direction LR

    class StreamRequest~T~ {
        <<interface>>
        +method(method) StreamRequest
        +headers(headers) StreamRequest
        +query(query) StreamRequest
        +body(body) StreamRequest
        +signal(signal) StreamRequest
        +reconnect(reconnect) StreamRequest
        +json() StreamRequest
    }

    class EventStream~T~ {
        -Streamer streamer
        -string url
        -StreamOptions options
        +[Symbol.asyncIterator]() AsyncIterator
    }

    class Streamer {
        <<interface>>
        +stream(url, init, settings) AsyncIterable~ServerEvent~
    }

    class Http {
        +sse(url, options) StreamRequest
        +exchange(url, init) Promise~Response~
        +failure(response) Promise~HttpError~
    }

    class Kernel {
        <<interface>>
        +exchange(url, init) Promise~Response~
        +failure(response) Promise~HttpError~
    }

    class Subscription {
        -Kernel kernel
        +stream(url, init, settings) AsyncGenerator~ServerEvent~
        -connection(stream) AsyncGenerator~ServerEvent~
        -open(url, init) Promise~Response~
    }

    class Reconnection {
        +EventCursor cursor
        -number retries
        -number delay
        -number failures
        +seen() void
        +headers(headers) HeadersInit
        +allows() boolean
        +wait(signal) Promise~boolean~
    }

    class EventCursor {
        <<interface>>
        id: string
        retry: number or null
    }

    class ServerEvent~T~ {
        <<interface>>
        event: string
        data: T
        id: string
        retry: number or null
    }

    AsyncIterable <|-- StreamRequest
    StreamRequest <|.. EventStream
    EventStream o-- Streamer
    Streamer <|.. Subscription
    Kernel <|.. Http
    Subscription o-- Kernel
    Http ..> EventStream : sse(), through the sse plugin
    Subscription ..> Reconnection : one per loop
    Subscription ..> SseParser : reads each connection
    SseParser ..> ServerEvent : yields
    Reconnection *-- EventCursor : последний id и retry
    SseParser ..> EventCursor : пишет
```

## Жизнь потока

```mermaid
sequenceDiagram
    participant C as for await
    participant S as EventStream
    participant H as Subscription
    participant K as Http.exchange: hooks
    participant F as fetch
    participant P as SseParser
    participant R as Reconnection

    C->>S: [Symbol.asyncIterator]()
    S->>S: URL + query, RequestInit (method, headers, Accept, body)
    S->>H: stream(url, init, { reconnect, json })
    H->>R: new Reconnection(reconnect)
    loop while the connection may be opened again
        H->>R: headers(init.headers): Last-Event-ID
        H->>K: beforeRequest (after baseUrl and client headers)
        H->>F: fetch(url, init with its own signal)
        F-->>H: Response
        H->>K: afterResponse
        alt 204
            H-->>C: the loop ends
        else 4xx, 5xx or not text/event-stream
            H-->>C: throws HttpError
        else text/event-stream
            H->>P: events(response.body, reconnection.cursor)
            loop every event
                P-->>H: ServerEvent
                Note over P,R: id в конце блока, retry сразу, в cursor
                H->>R: seen(): count = 0
                H-->>C: the event, data parsed after .json()
            end
        end
        Note over H,R: dropped: if allows(), wait() and a new connection, otherwise throws HttpError
    end
```

## По шагам: что делает `for await`

1. `for await` вызывает `EventStream[Symbol.asyncIterator]()`. Тот добавляет query к URL и собирает `RequestInit`:
   метод (`GET`, или `POST`, если есть тело), заголовки с `Accept: text/event-stream`, если вызывающий код не задал
   `Accept` сам, тело, закодированное `Encoder` так же, как для `post()`, и сигнал. Тело, которое нельзя
   закодировать, или GET с телом бросают `HttpError('The request could not be built')` из первого `next()`.
2. `EventStream` передаёт URL, `RequestInit` и `{ reconnect, json }` в `Subscription.stream()` и возвращает его итератор.
3. `Subscription.stream()` создаёт один `Reconnection` на весь цикл и открывает первое соединение. У каждого соединения свой
   `AbortController`, объединённый с сигналом вызывающего кода, и `Last-Event-ID`, как только сервер прислал id.
4. Запрос проходит через клиент: `baseUrl`, заголовки клиента, хуки `beforeRequest`, затем `fetch`, затем хуки
   `afterResponse`. `timeout`, `retry` и `dedupe` к потоку не применяются.
5. Ответ проверяется: 204 завершает цикл без событий; статус ошибки бросает `HttpError`, в `data` которого тело
   ошибки, разобранное цепочкой; 2xx, чей тип не ровно `text/event-stream` (параметры вроде `charset` можно,
   `text/event-streaming` нельзя), бросает `HttpError('The response is not an event stream')`.
6. `SseParser` читает тело по мере поступления и пишет в `Reconnection.cursor`, общий для всех соединений: id блока,
   когда блок заканчивается, даже блока без `data:` (пустой `id:` его стирает), и паузу из `retry:`, как только поле
   пришло, как требует формат WHATWG. На каждое событие `Reconnection.seen()` сбрасывает счётчик; после `.json()` данные разбираются, а данные не в JSON бросают
   `HttpError('The event data could not be decoded')`.
7. Конец тела завершает цикл. Обрыв (тело падает с ошибкой) или соединение, которое не удалось открыть, решаются по
   правилам переподключения ниже.
8. Как бы ни закончился цикл (сам, через `break`, ошибкой или сигналом), `AbortController` соединения отменяется, и
   соединение закрывается. `SseParser` и `NdjsonParser` тоже отменяют тело, когда их цикл остановлен раньше, поэтому
   поток событий, прочитанный через `get()`, тоже закрывает соединение на `break`.

## Переподключение

| Что произошло | Без `.reconnect()` | С `.reconnect()` |
| --- | --- | --- |
| сервер завершил поток | цикл заканчивается | цикл заканчивается: ответ LLM готов, а переподключение отправило бы промпт ещё раз |
| 204 No Content | цикл заканчивается | цикл заканчивается (сервер просит не переподключаться) |
| соединение оборвалось посередине | бросает `HttpError('The event stream was interrupted')` со статусом ответа | пауза и новое соединение |
| `fetch` отклонён (сеть, сервер лежит) | бросает `HttpError('The request got no response')`, статус `0` | пауза и новое соединение |
| 4xx, 5xx | бросает `HttpError` со статусом и разобранным телом | так же, без переподключения |
| не `text/event-stream` | бросает `HttpError('The response is not an event stream')` | так же, без переподключения |
| данные не в JSON после `.json()` | бросает `HttpError('The event data could not be decoded')` | так же, без переподключения |
| хук бросил ошибку | бросает `HttpError` хука | так же, без переподключения |
| сигнал вызывающего кода отменён или `break` | цикл заканчивается без ошибки | так же, без паузы и без переподключения |

| `.reconnect(…)` | Переподключений подряд | Пауза |
| --- | --- | --- |
| не вызван или `0` | нет | — |
| `.reconnect()` | без ограничения, как в `EventSource` | 1000 мс |
| `.reconnect(3)` | 3 | 1000 мс |
| `.reconnect({ retries: 5, delay: 200 })` | 5 | 200 мс |

Счётчик считает «подряд»: каждое полученное событие его сбрасывает, поэтому поток, который рвётся раз в час,
переподключается бесконечно, а при лежащем сервере после `retries` неудач бросается последняя ошибка. Последнее поле
`retry:` от сервера заменяет паузу. `Last-Event-ID` несёт последний полученный id, даже из блока без
`data:`, а события нового соединения несут его, пока сервер не пришлёт другой; пустой `id:` его стирает, и тогда
`Last-Event-ID` не отправляется. Паузу длиннее, чем держит таймер (около 24,8 дня, в том числе из `retry:`), не ждут:
обрыв бросает ошибку, а не переподключается сразу. Переподключение POST отправляет то же тело ещё раз, поэтому поток с телом
`ReadableStream` переподключить нельзя.

## Как закрыть поток

```ts
const controller = new AbortController();
const stream = http.sse('/api/feed').signal(controller.signal).reconnect();

for await (const event of stream) {
    if (event.event === 'done') {
        break; // закрывает соединение
    }
}

controller.abort(); // откуда угодно: закрывает соединение и завершает цикл без ошибки
```

`break`, `return` и ошибка, брошенная в теле цикла, вызывают `return()` у итератора; `finally` в
`Http.connection()` отменяет соединение. Отмена через сигнал прерывает и паузу перед переподключением.

## По шагам

`http.sse('/api/chat').body({ prompt: 'Hi' }).json<{ delta: string }>().reconnect(2)` с
`extend({ baseUrl: 'https://api.example.com', hooks: { beforeRequest: [sign] } })`:

| Шаг | Что происходит |
| --- | --- |
| 1 | `for await` стартует: `EventStream` собирает `POST`, `Content-Type: application/json`, `Accept: text/event-stream`, тело `{"prompt":"Hi"}` |
| 2 | `Subscription.stream()`: `Reconnection` на 2 переподключения подряд, пауза 1000 мс |
| 3 | `prepare()`: `https://api.example.com/api/chat`; `sign` добавляет `Authorization`; `fetch` |
| 4 | 200 `text/event-stream`: `SseParser` отдаёт `{ data: '{"delta":"Hel"}', id: '1' }`, `Http` разбирает его в `{ delta: 'Hel' }` |
| 5 | соединение обрывается: `allows()` даёт true, `wait()` ждёт 1000 мс |
| 6 | второе соединение несёт `Last-Event-ID: 1`; `sign` снова работает и берёт свежий токен |
| 7 | сервер завершает поток: цикл заканчивается |

## NDJSON: `http.ndjson()`

Плагин `ndjson` добавляет `http.ndjson<T>(url)`: поток значений NDJSON-ответа (`application/x-ndjson`, JSON Lines), по
одному на строку, которые попадают в цикл, как только строка пришла. Длинная выгрузка, хвост журнала или ответ модели
читаются, пока сервер их пишет ([ADR 0014](../../adr/ru/0014-ndjson-stream.md)). `.as('ndjson')` и автоматическое
определение по-прежнему читают весь ответ в массив.

```ts
import { ndjson } from '@metapraxis/jext-http/ndjson';

const api = http.extend({ use: [ndjson] });

for await (const log of api.ndjson<Log>('/api/logs')) {
    table.add(log); // каждая строка, разобранная, как только пришла
}

for await (const row of api.ndjson<Row>('/api/export').body({ from: '2026-01-01' }).signal(controller.signal)) {
    rows.push(row); // тело делает его POST
}
```

| | `http.sse()` | `http.ndjson()` |
| --- | --- | --- |
| что получает цикл | `ServerEvent<T>`: `event`, `data`, `id`, `retry` | `T`: разобранная строка |
| `Accept` | `text/event-stream` | `application/x-ndjson` |
| цепочка | `method`, `headers`, `query`, `body`, `signal`, `reconnect`, `json` | `method`, `headers`, `query`, `body`, `signal` |
| обрыв соединения | после `.reconnect()` открывается снова с `Last-Event-ID` | `HttpError`: у NDJSON нет id, с которого продолжить, и новое соединение повторило бы строки |
| `Content-Type` ответа | должен быть `text/event-stream` | не проверяется: каждая строка должна быть JSON |

| Файл | Вид | Что делает | Кто использует |
| --- | --- | --- | --- |
| `src/Contract/StreamRequest.ts` | интерфейс | `NdjsonRequest<T>`: `method`, `headers`, `query`, `body`, `signal` и `AsyncIterable<T>` | его возвращает `Http.ndjson()` |
| `src/Contract/StreamOptions.ts` | тип | `NdjsonOptions`: опции `http.ndjson(url, options)`, `StreamOptions` без `reconnect` и `json` | `NdjsonStream` |
| `src/Contract/Client.ts` | интерфейс | `Feeding`: метод `ndjson()`; он есть у `Http<F>`, когда в `F` есть `'ndjson'` | вызывающий код |
| `src/Request/StreamInit.ts` | класс | Общее у двух объектов потока: слияние заголовков, URL с параметрами, `RequestInit` с `Accept` потока, падающий итератор потока, который не собрать | `EventStream`, `NdjsonStream` |
| `src/Request/NdjsonStream.ts` | класс | Объект потока: ленивый и иммутабельный; `[Symbol.asyncIterator]()` собирает URL и `RequestInit` и обращается к `Feed` | `Http.ndjson()` |
| `src/Delivery/Feed.ts` | класс | `read()` отправляет запрос через `Kernel.exchange()`, превращает статус ошибки в `HttpError` клиента, отдаёт значения, закрывает соединение в `finally` | `NdjsonStream` |
| `src/Parsers/NdjsonParser.ts` | класс | `values()` делит тело на строки по мере прихода кусков и разбирает каждую; `wrap()` по-прежнему читает всё тело в массив | `Feed`, цепочка |
| `plugins/ndjson.ts` | плагин | Добавляет `NdjsonParser` (ранг 80) и `feed()`: `new NdjsonStream(new Feed(kernel), url, options)` | `Kit.part('feed')` |

```mermaid
classDiagram
    direction LR

    class NdjsonRequest~T~ {
        <<interface>>
        +method(method) NdjsonRequest
        +headers(headers) NdjsonRequest
        +query(query) NdjsonRequest
        +body(body) NdjsonRequest
        +signal(signal) NdjsonRequest
    }

    class NdjsonStream~T~ {
        -Feed feed
        -string url
        -NdjsonOptions options
        +[Symbol.asyncIterator]() AsyncIterator
    }

    class StreamInit {
        +headers(current, added)$ Record
        +target(url, options)$ string
        +init(options, accept)$ RequestInit
        +failed(cause)$ AsyncIterator
    }

    class Feed {
        -Kernel kernel
        +read(url, init) AsyncGenerator
    }

    class NdjsonParser~T~ {
        +parse(data) boolean
        +wrap(response) Promise~T[]~
        +values(response) AsyncGenerator
    }

    NdjsonRequest <|.. NdjsonStream
    NdjsonStream ..> StreamInit : builds the request
    EventStream ..> StreamInit : builds the request
    NdjsonStream --> Feed : read()
    Feed --> Kernel : exchange(), failure()
    Feed ..> NdjsonParser : values()
```

### По шагам

`api.ndjson<Row>('/export').body({ from: 1 })` на `http.extend({ baseUrl: 'https://api.example.com', use: [ndjson] })`,
сервер пишет `{"id":1}\n{"id"`, а затем `:2}\n`:

| Шаг | Что происходит |
| --- | --- |
| 1 | `Http.ndjson()` обращается к `Kit.part('feed')`, тот вызывает `feed()` плагина: новый `NdjsonStream`, ничего не отправлено |
| 2 | `for await` начинается: `StreamInit.init()` собирает `POST`, `Content-Type: application/json`, `Accept: application/x-ndjson`, тело `{"from":1}` |
| 3 | `Feed.read()` объединяет сигнал вызывающего кода со своим и отправляет запрос через `Kernel.exchange()`: действуют `baseUrl`, заголовки клиента и хуки |
| 4 | 200: `NdjsonParser.values()` декодирует первый кусок; `{"id":1}` это целая строка, она уходит в цикл, `{"id"` ждёт |
| 5 | второй кусок дописывает строку: `{ id: 2 }` уходит в цикл |
| 6 | тело закончилось: последняя строка, даже без перевода строки, разбирается, и цикл заканчивается |

Строка не в JSON бросает `HttpError('The NDJSON line could not be decoded')` со статусом и ответом; строки до неё уже
попали в цикл. Статус ошибки бросает `HttpError`, который клиент строит для него, с разобранным телом в `data`. Обрыв
соединения бросает `HttpError('The NDJSON stream was interrupted')`. `break` и сигнал закрывают соединение без ошибки,
как у `http.sse()`.

## Где это протестировано

| Что | Тесты |
| --- | --- |
| объект потока | `tests/Unit/Request/EventStream/`: ленивость, каждый цикл подключается заново, GET по умолчанию с `Accept`, POST, тело делает POST, GET с телом, тело, которое нельзя сериализовать, заголовки, свой `Accept`, query, сигнал, reconnect с ограничением и без, json, иммутабельность, опции = цепочка |
| состояние переподключений | `tests/Unit/Delivery/Reconnection/`: выключено, лимит, без лимита, сброс событием, `Last-Event-ID` из cursor и отсутствует, пауза по умолчанию и заданная, `retry:`, отмена во время паузы и до неё |
| фасад | `tests/Unit/Http/Http.sse.*`: события, json, данные не в JSON, статус ошибки, не поток событий, 204, сетевая ошибка, обрыв, переподключение после обрыва и после сетевой ошибки, переподключения кончились, без переподключения в конце потока, `break`, отмена, `extend()` с хуками, хуки на каждое соединение, хук с ошибкой, типы |
| cursor и конец цикла | `tests/Unit/Parsers/SseParser/SseParser.events.cursor.*` (id или `retry:` без данных, пустой id, id прошлого соединения), `SseParser.wrap.break`, `NdjsonParser.values.break`, `SseParser.parse.reject.suffix`, `SseParser.accepts.parameters` |
| `http` против локального сервера | `tests/Feature/Http/Http.sse.stream`, `Http.sse.json`, `Http.sse.reconnect.id-only` и `.id-reset` (`Last-Event-ID` после блока без данных и после пустого id), `Http.sse.content-type.suffix`, `Http.sse.chain.break` (поток, прочитанный через `get()`, закрывается на `break`) |
| по сети | `tests/Integration/Http/Http.sse` (мелкие куски), `Http.sse.post` (тело и токен), `Http.sse.reconnect` (сервер рвёт соединение, `Last-Event-ID`), `Http.sse.break` (сервер видит закрытие) |
| NDJSON: чтение строк | `tests/Unit/Parsers/NdjsonParser/NdjsonParser.values.*`: строка, разорванная между кусками, CRLF и двухбайтовый символ, последняя строка без перевода и пустые строки, нет тела, строка не в JSON |
| NDJSON: объект потока | `tests/Unit/Request/NdjsonStream/`: GET с `Accept: application/x-ndjson` и query, иммутабельность, GET с телом |
| NDJSON: чтение через клиент | `tests/Unit/Delivery/Feed/`: ошибка статуса, нет ответа, отменено вызывающим кодом; `tests/Unit/Root/Kit/Kit.part.missing`; `tests/Unit/Http/Http.ndjson.types` (только с плагином, без `reconnect` и `json`) |
| NDJSON против локального сервера | `tests/Feature/Http/Http.ndjson.stream.*`: строки по мере прихода ответа, POST с query и заголовками, статус ошибки, битая строка, обрыв соединения, `break` закрывает соединение, отмена; `Http.core.ndjson` (без плагина); урок [83.ndjson.stream](../../examples/83.ndjson.stream/ru.md) |
