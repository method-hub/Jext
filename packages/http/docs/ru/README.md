# Архитектура @metapraxis/jext-http

[English version](../en/README.md)

Как `http.send()` превращает `Response` в значение, почему это устроено именно так и как это расширять. Решения:
[`adr/`](../../adr/ru/README.md).

## Главы

- [Объект запроса](requests.md)
- [Выбор формата: `.as()`](formats.md)
- [Проверка данных: `.schema()`](schema.md)
- [Общие настройки: `extend()`](client.md)
- [Таймауты и повторы: `.timeout()`, `.retry()`](reliability.md)
- [Транспорты и прогресс: `.onUploadProgress()`, `.onDownloadProgress()`](progress.md)
- [События сервера: `http.sse()`](streams.md)
- [Хуки и dedupe: `hooks`, `.dedupe()`](hooks.md)
- [Ошибки](errors.md)
- [Уроки: `examples/`](lessons.md)
- [Тесты](tests.md)

## Коротко

`http.send(url, init)` вызывает `fetch` и передаёт `Response` цепочке декодеров. Каждый декодер отвечает на один
вопрос: «это мой ответ?». Первый, кто ответил «да», декодирует ответ. Если не ответил никто, результатом будет
`ArrayBuffer`. Вызывающий код формат не указывает: он берётся из самого ответа (Content-Type,
Content-Disposition, статус и тело, если Content-Type нет), если только вызывающий код не выбрал его сам через
`.as(format)`. Схема, переданная в `.schema()`, проверяет разобранные данные в рантайме. `.timeout()` ограничивает каждую
попытку, `.retry()` повторяет неудачную, а `extend()` создаёт клиент с общим базовым URL, заголовками, таймаутом и повторами.
`.onUploadProgress()` и `.onDownloadProgress()` сообщают прогресс тел. `http.sse()` читает Server-Sent Events
через `for await` и переподключается после обрыва. Хуки клиента вызываются вокруг каждого запроса, а `.dedupe()`
позволяет одинаковым запросам в полёте получить один общий ответ. `send()` ничего не бросает, а возвращает
`{ data, error }` ([ADR 0004](../../adr/ru/0004-result-instead-of-exceptions.md)).

## Паттерн: Chain of Responsibility

Цепочка это [Chain of Responsibility](https://refactoring.guru/ru/design-patterns/chain-of-responsibility) в
варианте со списком: `Root` хранит декодеры по порядку и опрашивает их по одному, а не каждый декодер держит ссылку
на следующий. Почему выбран этот паттерн и что отвергли: [ADR 0001](../../adr/ru/0001-parser-chain.md).

- **Обработчик** это `Decoder<T>`: `parse(data)` решает, `wrap(response)` декодирует.
- **Цепочка** это `Chain<T>`, её реализует `Root`: он один раз собирает `Data` и останавливается на первом `true`.
- **Фасад** это `Http`: `send()` и методы `get`, `post` и т.д. прячут `fetch` и цепочку.
- **Фабрика** это `Bootstrap`: собирает цепочку в порядке приоритета.

Это не Composite: `Root` не реализует `Decoder`, цепочки не вкладываются друг в друга, и ответ обрабатывает только
один декодер.

## Классы

```mermaid
classDiagram
    direction LR

    class Http {
        -Chain parsers
        -Picker picker
        -ClientOptions defaults
        -HookRunner hooks
        -Inflight inflight
        +extend(options) Http
        +send(url, init, options) Promise~Result~
        +get(url, options) HttpRequest
        +post(url, options) BodyRequest
        +sse(url, options) StreamRequest
        +stream(url, init, settings) AsyncGenerator
    }

    class Sender {
        <<interface>>
        +send(url, init, options) Promise~Result~
    }

    class Streamer {
        <<interface>>
        +stream(url, init, settings) AsyncIterable
    }

    class StreamRequest~T~ {
        <<interface>>
        +method(method) StreamRequest
        +body(body) StreamRequest
        +reconnect(reconnect) StreamRequest
        +json() StreamRequest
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
    }

    class HttpError~E~ {
        +status number
        +response Response or null
        +data E or null
        +cause unknown
    }

    class ValidationError~E~ {
        +issues StandardIssue[]
        +value unknown
    }

    class Picker {
        -Decoder empty
        -Record decoders
        +decode(response, format) Promise~unknown~
    }

    class Delivery {
        +send(url, init, options)$ Promise~Response~
    }

    class RetryPolicy {
        +retries(attempt, response) boolean
        +recovers(attempt, error) boolean
        +wait(attempt, response) number
    }

    class Transport {
        <<interface>>
        +send(url, init) Promise~Response~
    }

    class Chain~T~ {
        <<interface>>
        +add(parser) this
        +remove(parser) this
        +decode(response) Promise~T~
    }

    class Hub~T~ {
        <<abstract>>
        -Map parsers
        +add(parser) this
        +remove(parser) this
        +parsers Map
    }

    class Root~T~ {
        +decode(response) Promise~T~
    }

    class Decoder~T~ {
        <<interface>>
        +parse(data) boolean or Promise~boolean~
        +wrap(response) Promise~T~
    }

    class Data {
        <<interface>>
        response: Response
        contentType: string
        disposition: string
    }

    class Bootstrap {
        +init() Http
    }

    Hub <|-- Root
    Chain <|.. Root
    Http o-- Chain
    Sender <|.. Http
    HttpRequest <|-- BodyRequest
    BodyRequest <|.. FluentRequest
    FluentRequest o-- Sender
    Http ..> FluentRequest : creates
    Http ..> HttpError : Result.error
    Streamer <|.. Http
    StreamRequest <|.. EventStream
    EventStream o-- Streamer
    Http ..> EventStream : sse() creates
    Http o-- HookRunner : hooks
    Http o-- Inflight : dedupe
    Http ..> Reconnection : one per stream
    Error <|-- HttpError
    HttpError <|-- ValidationError
    Http ..> ValidationError : schema issues
    Http o-- Picker
    Picker o-- "1..*" Decoder
    Bootstrap ..> Picker : builds
    Http ..> Delivery : transport, timeout, retry
    Delivery ..> RetryPolicy
    Delivery ..> Transport : fetch or XHR
    Transport <|.. FetchTransport
    Transport <|.. XhrTransport
    Http ..> Http : extend() returns a new one
    Root o-- "1..*" Decoder
    Decoder ..> Data
    Bootstrap ..> Root : builds
    Bootstrap ..> Http : returns
    Decoder <|.. JsonParser
    Decoder <|.. CsvParser
    Decoder <|.. SseParser
    Decoder <|.. TextParser
```

На схеме нарисованы четыре декодера из тринадцати, остальные реализуют `Decoder` так же.

| Файл | Что в нём |
| --- | --- |
| `index.ts` | готовый клиент `http`, `HttpError`, `ValidationError`, типы `Result`, `ServerEvent`, `Format`, `Formats`, `StandardSchema`, `InferOutput`, `StreamRequest`, `StreamOptions`, `Reconnect`, `Hooks` и другие |
| `src/Bootstrap.ts` | порядок цепочки и декодер каждого формата |
| `src/Http.ts` | `send()`: настройки клиента, хуки, `Inflight` или `Delivery`, потом `chain.decode()` или `picker.decode()`, потом схема, результат заворачивается в `Result`; `extend()`; `sse()` и `stream()` |
| `src/Error/HttpError.ts` | ошибка запроса, который не дал данных |
| `src/Error/ValidationError.ts` | ошибка данных, которые не прошли схему |
| `src/Request/FluentRequest.ts` | объект запроса, который возвращают `get`, `post` и остальные |
| `src/Request/EventStream.ts` | объект потока, который возвращает `sse()` |
| `src/Request/Encoder.ts`, `QueryString.ts` | как кодируются `body()` и `query()` |
| `src/Root/Hub.ts` | реестр: декодеры по имени класса, в порядке добавления |
| `src/Root/Root.ts` | цепочка: опрашивает декодеры по порядку, в конце `arrayBuffer()` (`null`, если он пуст) |
| `src/Root/Picker.ts` | `.as(format)`: разбирает декодером выбранного формата |
| `src/Request/BaseUrl.ts` | склеивает `baseUrl` клиента и относительный URL |
| `src/Delivery/Delivery.ts`, `RetryPolicy.ts` | каждая попытка через транспорт с таймаутом, и когда и сколько ждать перед повтором |
| `src/Delivery/HookRunner.ts`, `Inflight.ts`, `Reconnection.ts` | хуки клиента, одинаковые запросы в полёте, состояние переподключений потока |
| `src/Transport/` | `FetchTransport`, `XhrTransport` (для прогресса отправки) и `Meter` (числа прогресса) |
| `src/Contract/` | `Chain`, `Decoder`, `Data`, `ServerEvent`, `Result`, `Failure`, `Sender`, `HttpRequest`, `BodyRequest`, `RequestOptions`, `Query`, `Payload`, `Format`, `Formats`, `Decoding`, `StandardSchema`, `SendOptions`, `DeliveryOptions`, `RetryOptions`, `ClientOptions`, `Progress`, `Transport`, `Hooks`, `StreamRequest`, `StreamOptions`, `Streamer`, `Reconnect` |
| `src/Parsers/` | по декодеру на формат |

## Один запрос

```mermaid
sequenceDiagram
    participant C as caller
    participant H as Http
    participant F as fetch
    participant R as Root
    participant D as Decoder 1..n

    C->>H: send(url, init)
    H->>F: fetch(url, init)
    F-->>H: Response
    H->>R: decode(response)
    R->>R: contentType, disposition (lower case)
    loop in Bootstrap order
        R->>D: parse({ response, contentType, disposition })
        D-->>R: false
    end
    R->>D: parse(...)
    D-->>R: true
    R->>D: wrap(response)
    D-->>R: value
    R-->>H: value
    alt response.ok
        H-->>C: { data: value, error: null }
    else 4xx, 5xx
        H-->>C: { data: null, error: HttpError(status, data: value) }
    end
    Note over R: no decoder accepted → response.arrayBuffer()
    Note over H: fetch rejected or decode threw → { data: null, error: HttpError(cause) }
```

Это путь по умолчанию. `.as(format)` для ответа 2xx заменяет `Root` на `Picker`, а `.schema()` добавляет проверку
после разбора: см. [Выбор формата](formats.md#выбор-формата-as) и [Проверка данных](schema.md#проверка-данных-schema). `fetch` вызывается через `Delivery`, который
добавляет таймаут и повторы: см. [Таймауты и повторы](reliability.md#таймауты-и-повторы-timeout-retry).
