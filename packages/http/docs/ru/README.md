# Архитектура @metapraxis/jext-http

[English version](../en/README.md)

Как `http.send()` превращает `Response` в значение, почему это устроено именно так и как это расширять. Решения:
[`adr/`](../../adr/ru/README.md).

## Главы

- [Объект запроса](requests.md)
- [Плагины: `http.extend({ use })`](plugins.md)
- [Выбор формата: `.as()`](formats.md)
- [Проверка данных: `.schema()`](schema.md)
- [Общие настройки: `extend()`](client.md)
- [Таймауты и повторы: `.timeout()`, `.retry()`](reliability.md)
- [Транспорты и прогресс: `.onUploadProgress()`, `.onDownloadProgress()`](progress.md)
- [Потоки: `http.sse()` и `http.ndjson()`](streams.md)
- [Хуки и dedupe: `hooks`, `.dedupe()`](hooks.md)
- [Кэш: опция `cache`](cache.md)
- [Авторизация, очередь, страницы и моки: `auth`, `queue`, `.paginate()`, `mock()`](auth-queue-pages.md)
- [Ошибки](errors.md)
- [Уроки: `examples/`](lessons.md)
- [Тесты](tests.md)

## Коротко

`http.send(url, init)` вызывает `fetch` и передаёт `Response` цепочке декодеров. Каждый декодер отвечает на один
вопрос: «это мой ответ?». Первый, кто ответил «да», декодирует ответ. Если не ответил никто, результатом будет
`ArrayBuffer`. Вызывающий код формат не указывает: он берётся из самого ответа (Content-Type,
Content-Disposition, статус и тело, если Content-Type нет), если только вызывающий код не выбрал его сам через
`.as(format)`. Схема, переданная в `.schema()`, проверяет разобранные данные в рантайме. `.timeout()` ограничивает каждую
попытку, `.retry()` (плагин retry) повторяет неудачную, а `extend()` создаёт клиент с общим базовым URL, заголовками, таймаутом и повторами.
`.onUploadProgress()` и `.onDownloadProgress()` сообщают прогресс тел. `http.sse()` читает Server-Sent Events
через `for await` и переподключается после обрыва. Хуки клиента вызываются вокруг каждого запроса, а `.dedupe()`
позволяет одинаковым запросам в полёте получить один общий ответ; опция `cache` хранит ответы GET в памяти. `send()` ничего не бросает, а возвращает
`{ data, error }` ([ADR 0004](../../adr/ru/0004-result-instead-of-exceptions.md)).

Ядро читает JSON и текст; остальные декодеры, `http.sse()`, прогресс, dedupe, cache, schema и same-origin это плагины,
которые ставятся через `http.extend({ use: [...] })`, поэтому в сборку приложения попадает только то, что оно
импортировало ([ADR 0012](../../adr/ru/0012-plugins.md), [Плагины](plugins.md)).

## Архитектура: микроядро

Пакет это микроядро с фиксированным набором точек расширения. Ядро не знает ни одного плагина по имени: `Kit` хранит
установленные и отдаёт ядру ту часть, которую оно просит, или даёт ошибку `No plugin adds "<feature>"`. Каждый плагин
это один объект `Extension`, который заполняет только нужные ему части (`parsers`, `transport`, `share`, `open`, `feed`,
`check`, `guard`), а его тип добавляет клиенту свои методы и опции. Набор частей задаёт пакет: приложение добавляет свой
формат через `decoder()`, остальные части внутренние. Таблица частей:
[Плагины › Микроядро](plugins.md#микроядро-с-фиксированным-набором-точек-расширения).

## Паттерн: Chain of Responsibility

Цепочка это [Chain of Responsibility](https://refactoring.guru/ru/design-patterns/chain-of-responsibility) в
варианте со списком: `Root` хранит декодеры по порядку и опрашивает их по одному, а не каждый декодер держит ссылку
на следующий. Почему выбран этот паттерн и что отвергли: [ADR 0001](../../adr/ru/0001-parser-chain.md).

- **Обработчик** это `Decoder<T>`: `parse(data)` решает, `wrap(response)` декодирует.
- **Цепочка** это `Chain<T>`, её реализует `Root`: он один раз собирает `Data` и останавливается на первом `true`.
- **Фасад** это `Http`: `send()` и методы `get`, `post` и т.д. прячут `fetch` и цепочку.
- **Фабрика** это `Bootstrap`: собирает ядро (`EmptyParser`, `JsonParser`, `TextParser`) в `Kit`.
- **Плагины** это объекты `Extension`: `Kit` расставляет их декодеры по рангу и берёт у них транспорт, общий
  доступ к запросам и открытие потока ([Плагины](plugins.md)).

Это не Composite: `Root` не реализует `Decoder`, цепочки не вкладываются друг в друга, и ответ обрабатывает только
один декодер.

## Классы

```mermaid
classDiagram
    direction LR

    class Http {
        -Kit kit
        -ClientOptions defaults
        -Hooks[] hooks
        -Sharing sharing
        +extend(options) Http
        +send(url, init, options) Promise~Result~
        +get(url, options) HttpRequest
        +post(url, options) BodyRequest
        +sse(url, options) StreamRequest
        +exchange(url, init) Promise~Response~
        +failure(response) Promise~HttpError~
    }

    class Kit {
        -Root chain
        -Picker picker
        -Extension[] extensions
        +with(plugins) Kit
        +decode(response) Promise~unknown~
        +pick(response, format) Promise~unknown~
        +transport(url, options) Transport
        +share() Sharing or null
        +open(kernel, url, options) StreamRequest
        +missing(feature)$ HttpError
    }

    class Extension {
        <<interface>>
        name: string
        parsers: Placed[]
        +transport(url, options) Transport
        +share() Sharing
        +open(kernel, url, options) StreamRequest
    }

    class Kernel {
        <<interface>>
        +exchange(url, init) Promise~Response~
        +failure(response) Promise~HttpError~
    }

    class Subscription {
        -Kernel kernel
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
        +send(request, timeout, transport)$ Promise~Response~
    }

    class Retrying {
        +send(request, retry, transport)$ Promise~Response~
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
    Http o-- Kit
    Kit o-- Root
    Kit o-- Extension : installed plugins
    Kernel <|.. Http
    Streamer <|.. Subscription
    Subscription o-- Kernel
    Sender <|.. Http
    HttpRequest <|-- BodyRequest
    BodyRequest <|.. FluentRequest
    FluentRequest o-- Sender
    Http ..> FluentRequest : creates
    Http ..> HttpError : Result.error
    StreamRequest <|.. EventStream
    EventStream o-- Streamer
    Kit ..> EventStream : open() through the sse plugin
    Kit ..> HookRunner : hook() through the hooks plugin
    Http o-- Inflight : Sharing of the dedupe plugin
    Http o-- Store : Sharing of the cache plugin
    Subscription ..> Reconnection : one per stream
    Error <|-- HttpError
    HttpError <|-- ValidationError
    Http ..> ValidationError : schema issues
    Kit o-- Picker
    Picker o-- "1..*" Decoder
    Bootstrap ..> Kit : builds the core
    Http ..> Delivery : transport, timeout
    Http ..> Kit : retry, the retry plugin
    Kit ..> Retrying
    Retrying ..> Delivery : each attempt
    Retrying ..> RetryPolicy
    Delivery ..> Transport : fetch, or the progress plugin
    Transport <|.. FetchTransport
    Transport <|.. XhrTransport
    Http ..> Http : extend() returns a new one
    Root o-- "1..*" Decoder
    Decoder ..> Data
    Bootstrap ..> Http : returns
    Decoder <|.. JsonParser
    Decoder <|.. CsvParser
    Decoder <|.. SseParser
    Decoder <|.. TextParser
    Decoder <|.. CustomParser
```

На схеме нарисованы пять декодеров из четырнадцати, остальные реализуют `Decoder` так же. Три из них в ядре,
остальные приходят с плагинами.

| Файл | Что в нём |
| --- | --- |
| `index.ts` | готовый клиент `http`, `HttpError`, `ValidationError`, типы `Result`, `ServerEvent`, `Format`, `Formats`, `StandardSchema`, `InferOutput`, `StreamRequest`, `StreamOptions`, `Reconnect`, `Hooks` и другие |
| `src/Bootstrap.ts` | ядро: `EmptyParser`, `JsonParser`, `TextParser` с их рангами, в `Kit` |
| `src/Root/Kit.ts` | декодеры ядра и установленных плагинов, отсортированные по рангу в `Root` и `Picker`; транспорт, общий доступ к запросам и открытие потока от плагинов; `HttpError` про отсутствующий плагин |
| `plugins/` | по плагину на файл (`sse`, `progress`, `dedupe`, `cache`, `xml`, `csv`, `ndjson`, `html`, `form`, `binary`), `all` и `decoder()`, который делает плагин из формата приложения; каждый это subpath-экспорт |
| `umd.ts` | вход UMD-файла: ядро и все плагины |
| `src/Http.ts` | `send()`: настройки клиента, хуки, sharing плагинов dedupe и cache или `Delivery`, потом `kit.decode()` или `kit.pick()`, потом схема, результат заворачивается в `Result`; `extend()` с `use`; `sse()` через kit; `exchange()` и `failure()` для плагинов |
| `src/Error/HttpError.ts` | ошибка запроса, который не дал данных |
| `src/Error/ValidationError.ts` | ошибка данных, которые не прошли схему |
| `src/Request/FluentRequest.ts` | объект запроса, который возвращают `get`, `post` и остальные |
| `src/Request/EventStream.ts` | объект потока, который возвращает `sse()` |
| `src/Request/NdjsonStream.ts`, `StreamInit.ts` | объект потока, который возвращает `ndjson()`, и сборка запроса, общая для обоих объектов потока |
| `src/Delivery/Feed.ts` | читает строки `ndjson()` через клиент (плагин ndjson) |
| `src/Request/Encoder.ts`, `QueryString.ts` | как кодируются `body()` и `query()` |
| `src/Root/Hub.ts` | реестр: декодеры по классу (по конструктору, а не по имени, которое минификатор может убрать), в порядке добавления |
| `src/Root/Root.ts` | цепочка: опрашивает декодеры по порядку, в конце `arrayBuffer()` (`null`, если он пуст) |
| `src/Root/Picker.ts` | `.as(format)`: разбирает декодером выбранного формата |
| `src/Request/BaseUrl.ts` | склеивает `baseUrl` клиента и относительный URL |
| `src/Delivery/Delivery.ts` | одна попытка через транспорт с её таймаутом |
| `src/Delivery/Retrying.ts`, `RetryPolicy.ts` | плагин retry: повторяет неудачные попытки, решает, когда и сколько ждать перед повтором |
| `src/Delivery/HookRunner.ts`, `Inflight.ts`, `Store.ts`, `Reconnection.ts`, `Subscription.ts` | хуки клиента (плагин hooks), одинаковые запросы в полёте (плагин dedupe), сохранённые ответы (плагин cache), состояние переподключений потока, соединения потока (плагин sse) |
| `src/Transport/` | `FetchTransport`, `XhrTransport` (для прогресса отправки) и `Meter` (числа прогресса) |
| `src/Contract/` | `Chain`, `Decoder`, `Data`, `ServerEvent`, `Result`, `Failure`, `Sender`, `HttpRequest`, `BodyRequest`, `RequestOptions`, `Query`, `Payload`, `Format`, `Formats`, `Decoding`, `StandardSchema`, `SendOptions`, `DeliveryOptions`, `RetryOptions`, `ClientOptions`, `Progress`, `Transport`, `Hooks`, `StreamRequest`, `StreamOptions`, `Streamer`, `Reconnect`, `Client`, `Http`, `Plugin`, `Feature`, `Extension`, `Kernel`, `Sharing` |
| `src/Parsers/` | по декодеру на формат |
| `tooling/PrivateNames.ts`, `vite.config.ts` | сборка: имена приватных членов, которые можно сократить, и их короткие имена, переданные esbuild для каждого чанка ([ADR 0013](../../adr/ru/0013-private-names.md)) |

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
    loop in the order of rank (core and plugins)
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

Это путь по умолчанию. `.as(format)` для ответа 2xx заменяет `Root` на `Picker`, а `.schema()` (плагин schema) добавляет проверку
после разбора: см. [Выбор формата](formats.md#выбор-формата-as) и [Проверка данных](schema.md#проверка-данных-schema). `fetch` вызывается через `Delivery`, который
добавляет таймаут; плагин retry повторяет неудачные попытки через него: см. [Таймауты и повторы](reliability.md#таймауты-и-повторы-timeout-retry).
