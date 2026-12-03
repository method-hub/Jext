# Таймауты и повторы: `.timeout()`, `.retry()`

[English version](../en/reliability.md)

У `fetch` нет таймаута: зависший сервер держит запрос открытым вечно. А 503 или оборванное соединение обычно
проходят через мгновение. `.timeout(ms)` завершает слишком долгую попытку, `.retry()` повторяет неудачную.

```ts
await http.get('/api/report').timeout(5000).retry(2);
await http.get('/api/report', { timeout: 5000, retry: 2 }); // тот же запрос
await http.get('/api/report').retry({ limit: 3, statuses: [503], delay: 1000 }); // только 503, ждёт 1 с, 2 с, 4 с
```

## Файлы и что делает каждый

| Файл | Что это | Что делает | Кто использует |
| --- | --- | --- | --- |
| `src/Delivery/Delivery.ts` | класс, статический | `send({ url, init }, { timeout, retry }, transport)`: отправляет каждую попытку через транспорт, выбранный клиентом (`fetch` или транспорт плагина progress, см. [Транспорты и прогресс](progress.md#транспорты-и-прогресс-onuploadprogress-ondownloadprogress)) с таймаутом и повторяет неудачные, пока разрешает политика. Отдаёт последний `Response` или отклоняется последней ошибкой. Без таймаута и повторов возвращает промис транспорта как есть, без политики и таймера. | `Http.send()` |
| `src/Delivery/RetryPolicy.ts` | класс | Создаётся на каждый запрос из `retry` и метода. `retries(attempt, response)` и `recovers(attempt, error)` говорят, повторять ли, `wait(attempt, response)` сколько ждать. | `Delivery` |
| `src/Contract/RetryOptions.ts` | интерфейс, тип | `RetryOptions { limit, methods?, statuses?, delay? }` и `Retry = number \| RetryOptions`. | `.retry()`, `ClientOptions` |
| `src/Contract/DeliveryOptions.ts` | интерфейс | `{ timeout?, retry? }`. | `SendOptions`, `ClientOptions` |
| `src/Contract/SendOptions.ts` | интерфейс | `Decoding & DeliveryOptions`: третий аргумент `send()`, `{ format, schema, timeout, retry }`. | `Sender`, `Http`, `FluentRequest` |

## Классы

```mermaid
classDiagram
    direction LR

    class Http {
        +send(url, init, options) Promise~Result~
        -deliver(url, init, options) Promise~Response~
        -timedOut(cause, timeout, signal)$ string or null
    }

    class Delivery {
        +send(request, options, transport)$ Promise~Response~
        -attempt(url, init, state)$ Promise~Response~
        -signal(signal, timeout)$ AbortSignal
        -sleep(ms, signal)$ Promise~void~
        -reason(signal)$ Error
    }

    class RetryPolicy {
        -number limit
        -boolean allowed
        -number[] statuses
        -number delay
        +retries(attempt, response) boolean
        +recovers(attempt, error) boolean
        +wait(attempt, response) number
        +errorName(error)$ string
        -allows(attempt) boolean
        -after(header)$ number or null
    }

    class SendOptions {
        <<interface>>
        format: Format
        schema: StandardSchema
        timeout: number
        retry: Retry
    }

    class RetryOptions {
        <<interface>>
        limit: number
        methods: string[]
        statuses: number[]
        delay: number
    }

    Http ..> SendOptions
    Http ..> Delivery
    Delivery ..> RetryPolicy : one per request
    RetryPolicy ..> RetryOptions
```

## Жизнь повторённого запроса

```mermaid
sequenceDiagram
    participant H as Http
    participant D as Delivery
    participant P as RetryPolicy
    participant F as fetch

    H->>D: send(url, init, { timeout: 5000, retry: 2 })
    D->>P: new RetryPolicy(2, 'GET')
    D->>F: attempt 1, signal = any(caller, timeout(5000))
    F-->>D: 503
    D->>P: retries(1, response)
    P-->>D: true
    D->>D: response.body.cancel()
    D->>P: wait(1, response)
    P-->>D: 300 ms (or Retry-After)
    D->>D: sleep(300), the caller's signal can stop it
    D->>F: attempt 2, a new timeout(5000)
    F-->>D: 200
    D->>P: retries(2, response)
    P-->>D: false
    D-->>H: Response 200
    Note over H: decoded as usual: Root or Picker, then the schema
```

## Как решает `RetryPolicy`

```mermaid
flowchart TD
    A["attempt N ended"] --> R{got a response?}
    R -->|yes| S{"status in statuses?<br/>408 429 500 502 503 504"}
    R -->|no| E{"error is TimeoutError<br/>or AbortError?"}
    E -->|yes| X["reject: no repeat"]
    E -->|"no: network error"| M
    S -->|no| OK["resolve with this response"]
    S -->|yes| M{"method in methods?<br/>GET HEAD PUT DELETE OPTIONS"}
    M -->|no| L["give up: last response or error"]
    M -->|yes| N{"N <= limit?"}
    N -->|no| L
    N -->|yes| W["wait: Retry-After or delay × 2^(N-1)"]
    W --> A2["attempt N + 1"]
```

| Опция | По умолчанию | Что значит |
| --- | --- | --- |
| `limit` | `0` (повторов нет) | сколько раз повторить после первой попытки; `retry(2)` отправит не больше 3 запросов |
| `methods` | `GET`, `HEAD`, `PUT`, `DELETE`, `OPTIONS` | методы, которые можно повторять, в любом регистре; POST и PATCH не идемпотентны |
| `statuses` | `408`, `429`, `500`, `502`, `503`, `504` | статусы, которые повторяются; сетевая ошибка повторяется всегда, таймаут и отмена никогда |
| `delay` | `300` | пауза перед первым повтором в мс, перед каждым следующим удваивается |

## Паузы: backoff и `Retry-After`

| Неудачная попытка | `delay: 300` | `delay: 1000` | `Retry-After: 2` | `Retry-After: <дата через 5 с>` |
| --- | --- | --- | --- | --- |
| 1 | 300 мс | 1000 мс | 2000 мс | 5000 мс |
| 2 | 600 мс | 2000 мс | 2000 мс | до этой даты |
| 3 | 1200 мс | 4000 мс | 2000 мс | до этой даты |

`Retry-After` берётся из ответа, который повторяется, как число секунд или HTTP-дата. Дата в прошлом
означает «без паузы»; отрицательное число или значение, которое не является ни тем, ни другим, некорректно, и
берётся `delay`. У сетевой ошибки ответа нет, поэтому для неё всегда берётся `delay`. Паузу длиннее, чем держит
таймер (2^31 − 1 мс, около 24,8 дня), из `Retry-After` или от удвоения, не ждут: попытка не повторяется, и её ответ
становится результатом ([ADR 0023](../../adr/ru/0023-timeouts-retries-requests.md)). Таймер с большим значением
срабатывает сразу, поэтому без этой проверки «приходите через месяц» от сервера стало бы повтором через 1 мс.

## Таймаут: свой на каждую попытку

```ts
signal = caller's signal ? AbortSignal.any([caller's signal, AbortSignal.timeout(ms)]) : AbortSignal.timeout(ms);
```

- Каждая попытка получает новый `AbortSignal.timeout(ms)`, поэтому `timeout(5000).retry(2)` может занять до 15 с
  плюс паузы. Паузы в таймаут не входят.
- Попытка, которая упала по таймауту, не повторяется: сервер, который завис один раз, скорее всего зависнет снова.
- `.signal()` вызывающего кода по-прежнему работает: он останавливает текущую попытку и паузу перед следующей, а
  результатом будет `HttpError` с `AbortError` в `cause`. Отменённый запрос не повторяется, какой бы ни была причина
  отмены: `controller.abort('user-cancel')` отклоняет `fetch` самой строкой, у которой нет имени для проверки, поэтому
  `Delivery` смотрит на сигнал вызывающего кода, а не на ошибку. С причиной-строкой в `cause` лежит эта строка.
- Без таймаута (`0` или не задан) `init` доходит до `fetch` без изменений.
- Объект `Request`, переданный в `send()`, сохраняет свой сигнал: когда в `init` сигнала нет, таймер объединяется с
  сигналом `Request`, а не заменяет его, поэтому отмена `Request` останавливает попытку и ожидания
  ([ADR 0020](../../adr/ru/0020-isolation-and-cancellation.md)).
- Объект `Request` клонируется на каждую попытку, поэтому повтор отправляет его тело ещё раз. Цена: пока попытки
  остаются, оригинал держит копию тела; для тела из `ReadableStream` это весь поток в памяти.
- Запрос, у которого тело (`.body()`) это `ReadableStream`, отправляется один раз, что бы ни говорил `.retry()`:
  первая попытка читает поток, а повтор только упал бы с `TypeError: body already used`. Результат это его первый
  ответ.
- Таймаут действует и пока читается тело. Если он сработал там, сообщение то же, что до заголовков,
  `The request timed out after N ms`, но `status` (200), `response` и `TimeoutError` в `cause` остаются: сервер
  ответил. Тело, которое не является корректным JSON, по-прежнему даёт `The response body could not be decoded`.
- **Таймаут на весь запрос**, вместе с повторами и паузами, это сигнал вызывающего кода:
  `.timeout(5000).retry(3).signal(AbortSignal.timeout(30_000))`. Когда он срабатывает, сообщение
  `The request timed out` без числа: `Http.timedOut()` называет миллисекунды, только когда запрос оборвал таймаут
  попытки, а узнаёт это по тому, что сигнал вызывающего кода не отменён.

## Что получит вызывающий код

| Что случилось | `data` | `error.status` | `error.message` | `error.cause` |
| --- | --- | --- | --- | --- |
| повтор удался | данные | ошибки нет | | |
| все попытки получили 503 | `null` | `503` | `503 Service Unavailable` | — (`error.data` это тело последнего 503) |
| все попытки упали с сетевой ошибкой | `null` | `0` | `The request got no response` | последний `TypeError` |
| попытка упала по таймауту | `null` | `0` | `The request timed out after 5000 ms` | `DOMException` `TimeoutError` |
| попытка упала по таймауту, пока читалось тело | `null` | `200` (`error.response` это ответ) | `The request timed out after 5000 ms` | `DOMException` `TimeoutError` |
| сработал `AbortSignal.timeout()` вызывающего кода | `null` | `0` | `The request timed out` | `DOMException` `TimeoutError` |
| вызывающий код отменил запрос, во время попытки или паузы | `null` | `0` | `The request got no response` | `DOMException` `AbortError` |
| POST получил 503 | `null` | `503` | `503 Service Unavailable` | — (отправлен один раз) |
| запрос с телом `ReadableStream` получил 503, `methods: ['POST']` | `null` | `503` | `503 Service Unavailable` | — (отправлен один раз) |

Тело ответа, который повторяется, отменяется, чтобы освободить соединение. Разбирается только последний ответ.

## По шагам

`http.get<User>('/users/1').timeout(1000).retry(2)`, а сервер отвечает 503, потом молчит 2 с.

| Шаг | Что происходит |
| --- | --- |
| 1 | `FluentRequest` передаёт `{ timeout: 1000, retry: 2 }` в `Http.send()` |
| 2 | `Delivery` создаёт `RetryPolicy(2, 'GET')`: `limit 2`, GET разрешён |
| 3 | попытка 1 с `AbortSignal.timeout(1000)`: 503 |
| 4 | `retries(1, 503)` даёт true; тело отменяется; `wait(1)` это 300 мс |
| 5 | попытка 2 с новым `AbortSignal.timeout(1000)`: ответа нет, через 1 с `fetch` отклоняется с `TimeoutError` |
| 6 | `recovers(2, TimeoutError)` даёт false: `Delivery` отклоняется |
| 7 | `Http` возвращает `{ data: null, error: HttpError('The request timed out after 1000 ms', status 0) }` |

## Где это протестировано

| Что | Тесты |
| --- | --- |
| `RetryPolicy` | `tests/Unit/Delivery/RetryPolicy/`: каждый повторяемый статус, другие статусы, лимит, POST и PATCH, идемпотентные методы, свои методы и статусы, выключено (`0`, не задано, отрицательное), сетевые ошибки, таймаут и отмена, сетевая ошибка у POST, backoff, `Retry-After` в секундах, датой, в прошлом, невалидный, без ответа |
| `Delivery` | `tests/Unit/Delivery/Delivery/`: один вызов без опций, повторяемые статусы, исчерпанные повторы, сетевая ошибка, исчерпанные сетевые ошибки, POST не повторяется, метод из `Request`, пауза 300 мс и `Retry-After` (фейковые таймеры), отмена во время паузы и до неё, таймаут, таймаут не повторяется, отмена вызывающим кодом до таймаута, отмена `Request` до таймаута, новый сигнал на каждую попытку, тело повторённого ответа освобождается |
| `Http.send` | `tests/Unit/Http/Http.send.timeout`, `Http.send.retry`, `Http.send.retry.exhausted` |
| `FluentRequest` | `tests/Unit/Request/FluentRequest/FluentRequest.timeout.*`, `FluentRequest.retry`: что доходит до `send()`, исходный объект не меняется, опции = цепочка, `body()` остаётся после них, тип `retry()` |
| `http` против локального сервера | `tests/Feature/Http/Http.retry`, `Http.retry.post`, `Http.timeout`, `Http.timeout.signal.request` (сигнал `Request` при таймауте клиента) |
| по сети | `tests/Integration/Http/Http.get.timeout`, `Http.get.retry`, `Http.get.retry.retry-after` |
