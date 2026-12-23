# Транспорты и прогресс: `.onUploadProgress()`, `.onDownloadProgress()`

[English version](../en/progress.md)

Для большой отправки или загрузки нужен индикатор прогресса. `.onDownloadProgress(listener)` считает тело ответа,
пока оно приходит. `.onUploadProgress(listener)`, который есть только у `post`, `put`, `patch` и `delete`, сообщает, сколько
тела запроса уже отправлено ([ADR 0008](../../adr/ru/0008-transport-and-progress.md)). Оба приходят с плагином
`progress` ([Плагины](plugins.md)): без него методов нет в типах, а слушатель, переданный из JavaScript, даёт
`HttpError('No plugin adds "progress": …')` ещё до отправки.

```ts
import { progress } from '@metapraxis/jext-http/progress';

const http = base.extend({ use: [progress] });
const { data, error } = await http
    .post<Upload>('/api/files')
    .body(formData)
    .onUploadProgress(({ percent }) => (bar.value = percent ?? 0))
    .onDownloadProgress(({ loaded }) => (label.textContent = `${loaded} bytes`));

await http.post<Upload>('/api/files', { body: formData, onUploadProgress: render }); // тот же запрос
http.get('/api/report').onUploadProgress(render); // не скомпилируется: у GET нет тела для отправки
```

## Зачем два транспорта

`fetch` не умеет сообщать прогресс отправки в Firefox и Safari. Потоковое тело запроса работает только в Chromium и
только по HTTP/2. У `XMLHttpRequest` `upload.onprogress` есть во всех браузерах. Поэтому запрос идёт через XHR,
только когда кто-то слушает его отправку, а в остальных случаях через `fetch`.

| У запроса есть | Транспорт | Почему |
| --- | --- | --- |
| нет слушателей прогресса | `FetchTransport`: обычный `fetch`, ответ как есть | для обычных запросов ничего не меняется |
| только `onDownloadProgress` | `FetchTransport`: `fetch` клиента (или глобальный), тело считается, пока читается | `fetch` отдаёт ответ потоком, его можно посчитать |
| `onUploadProgress` (и, может быть, `onDownloadProgress`) | `XhrTransport` | только XHR везде сообщает прогресс отправки |
| `onUploadProgress`, но нет `XMLHttpRequest` (Node) | `FetchTransport`; слушатель отправки не вызывается | XHR, у которого можно спросить, нет |
| `onUploadProgress` у объекта `Request`, переданного в `send()` | `FetchTransport`; слушатель отправки не вызывается | XHR не умеет отправлять `Request` |

## Файлы и что делает каждый

| Файл | Что это | Что делает | Кто использует |
| --- | --- | --- | --- |
| `src/Contract/Transport.ts` | интерфейс | `send(url, init): Promise<Response>`: отправляет одну попытку; отдаёт ответ с любым статусом, отклоняется, только если ответа нет. Внутренний. | `Delivery`, оба транспорта |
| `src/Transport/FetchTransport.ts` | класс | Вызывает `fetch`. Со слушателем загрузки заворачивает тело в считающий поток. | `Delivery` |
| `src/Transport/XhrTransport.ts` | класс | Отправляет через `XMLHttpRequest`, передаёт `upload.onprogress` и `onprogress`, заворачивает ответ в настоящий `Response`. | `Delivery` |
| `src/Transport/Meter.ts` | класс, статический | `of(loaded, total)` собирает `Progress`, `total(headers)` берёт размер из `Content-Length`, `count(body, total, listener)` считает поток. | оба транспорта |
| `src/Contract/Progress.ts` | интерфейсы, тип | `Progress { loaded, total?, percent? }`, `ProgressListener`, `ProgressOptions { onUploadProgress?, onDownloadProgress? }`. | `FluentRequest`, `SendOptions`, транспорты |
| `plugins/progress.ts` | плагин | `transport(url, options)` выбирает транспорт по таблице выше. | `Kit.transport()` |
| `src/Root/Kit.ts` | класс | `transport(url, options)`: простой `fetch` без слушателей, транспорт плагина progress со слушателями, `HttpError`, если плагин не стоит. | `Http.send()` |
| `src/Delivery/Delivery.ts` | класс, статический | `send(request, timeout, transport)` отправляет одну попытку через переданный транспорт; плагин retry (`Retrying`) отправляет через него каждую попытку. | `Http.send()`, `Retrying` |

## Классы

```mermaid
classDiagram
    direction LR

    class Delivery {
        +send(request, timeout, transport)$ Promise~Response~
    }

    class Kit {
        +transport(url, options) Transport
    }

    class Transport {
        <<interface>>
        +send(url, init) Promise~Response~
    }

    class FetchTransport {
        -ProgressListener download
        -Fetch fetch
        +send(url, init) Promise~Response~
    }

    class XhrTransport {
        -ProgressListener upload
        -ProgressListener download
        -number sent
        +send(url, init) Promise~Response~
        -open(url, init) XMLHttpRequest
        -finish(body) void
        -bodySize(body)$ number or null
        -response(xhr)$ Response
    }

    class Meter {
        +of(loaded, total)$ Progress
        +total(headers)$ number or null
        +count(body, total, listener)$ ReadableStream
    }

    class Progress {
        <<interface>>
        loaded: number
        total: number
        percent: number
    }

    Kit ..> Transport : direct fetch, or the one of the progress plugin
    Delivery ..> Transport : one per request
    Transport <|.. FetchTransport
    Transport <|.. XhrTransport
    FetchTransport ..> Meter
    XhrTransport ..> Meter
    Meter ..> Progress : builds
```

## `Progress`: что получает слушатель

| Поле | Когда есть | Значение |
| --- | --- | --- |
| `loaded` | всегда | сколько байт уже отправлено или получено |
| `total` | когда размер известен | размер всего тела в байтах |
| `percent` | когда есть `total` | `loaded / total` целым числом от 0 до 100, с округлением вниз, не больше 100; `100` для пустого тела |

Откуда берётся размер:

| Направление | Размер известен | Размер неизвестен |
| --- | --- | --- |
| загрузка | `Content-Length` ответа | нет `Content-Length` (chunked) или `Content-Encoding` не `identity`: тогда заголовок считает сжатые байты, а поток отдаёт распакованные |
| отправка | его знает XHR (`lengthComputable`), или тело это строка, `URLSearchParams`, `Blob` или буфер | `FormData`, если XHR тоже не сообщает размер |

Без размера слушатель всё равно вызывается: `{ loaded: 4096 }`, потом `{ loaded: 8192 }`. Интерфейс может показать
байты или спиннер, а слушатель, который ни разу не вызвался, выглядел бы как зависший запрос. `ProgressEvent`
делает так же с `lengthComputable: false`. Поэтому тип `percent?: number`.

```ts
.onDownloadProgress(({ loaded, percent }) => {
    label.textContent = percent === undefined ? `${(loaded / 1e6).toFixed(1)} MB` : `${percent}%`;
});
```

## Загрузка через `fetch`: подсчёт потока

```mermaid
sequenceDiagram
    participant D as Delivery
    participant T as FetchTransport
    participant F as fetch
    participant M as Meter
    participant C as Root decoder

    D->>T: send(url, init)
    T->>F: fetch(url, init)
    F-->>T: Response (headers, body stream)
    T->>M: total(headers): Content-Length or null
    T->>M: count(body, total, listener)
    M-->>T: counting stream
    T-->>D: new Response(counting stream, status, statusText, headers)
    Note over D,C: retry and status checks as usual
    C->>M: reads the body
    loop every chunk
        M->>M: loaded += chunk.byteLength
        M->>M: listener(of(loaded, total))
        M-->>C: the same chunk
    end
```

1. `FetchTransport` получает `Response` от `fetch`. Без слушателя загрузки он отдаёт его как есть.
2. Ответ без тела (204, HEAD) один раз сообщает `{ loaded: 0, total: 0, percent: 100 }` и отдаётся как есть.
3. Иначе `Meter.count()` заворачивает тело в новый `ReadableStream`. При каждом чтении он берёт кусок из исходного
   потока, прибавляет его размер к `loaded`, вызывает слушателя и передаёт кусок дальше без изменений. Отмена нового
   потока отменяет исходный.
4. Транспорт отдаёт `new Response(считающий поток, { status, statusText, headers })`. Декодеры читают его как
   обычно, поэтому слушатель вызывается, пока декодер читает, а не раньше. У нового `Response` нет `url` и
   `redirected`.

## Отправка через `XMLHttpRequest`

```mermaid
sequenceDiagram
    participant D as Delivery
    participant T as XhrTransport
    participant X as XMLHttpRequest
    participant L as upload listener

    D->>T: send(url, init)
    T->>X: open(method, url), headers, responseType arraybuffer
    T->>X: send(body)
    loop while the body is sent
        X-->>T: upload.onprogress(loaded, total)
        T->>L: Meter.of(loaded, total or body size)
    end
    X-->>T: onload
    T->>L: 100% if the body size is known and was not reported
    T->>T: headers from getAllResponseHeaders()
    T-->>D: new Response(Uint8Array of xhr.response, status, statusText, headers)
```

| `RequestInit` | Что с ним делает `XhrTransport` |
| --- | --- |
| `method`, `url` | `xhr.open(method, url)` |
| `headers` | `setRequestHeader` для каждого, включая Content-Type, который поставил `Encoder` |
| `body` | `xhr.send(body)`: строка, `FormData`, `URLSearchParams`, `Blob` или буфер. `ReadableStream` отклоняется с `TypeError`. |
| `credentials: 'include'` | `xhr.withCredentials = true` |
| `signal` | отмена вызывает `xhr.abort()`, а промис отклоняется с причиной сигнала (`AbortError` или `TimeoutError` от `.timeout()`) |
| `keepalive` | игнорируется: у XHR такой опции нет |

| Что делает XHR | Что отдаёт транспорт |
| --- | --- |
| `onload` | настоящий `Response`: статус, текст статуса, заголовки из `getAllResponseHeaders()`, тело из `xhr.response` (`ArrayBuffer`); без тела для 101, 204, 205, 304 |
| `onerror` | отклоняется с `TypeError('Network request failed')`, как `fetch` |
| `onabort` | отклоняется с причиной сигнала |

Ответ это настоящий `Response`, поэтому всё, что идёт после транспорта, не меняется: повторы, статус ошибки, цепочка
декодеров, `.as()`, `.schema()`, `{ data, error }`. XHR читает ответ целиком, поэтому поток (SSE, NDJSON)
разбирается только после того, как он закончится. Некоторые среды (jsdom, маленькие тела) не присылают событие
отправки с полным размером; когда пришёл ответ, отправка уже закончена, поэтому транспорт сам сообщает 100%, если
знает размер тела.

## Вместе с таймаутами и повторами

`Http` выбирает один транспорт на запрос и отправляет через него каждую попытку (с `.retry()` через плагин retry),
поэтому `.timeout()` и `.retry()` работают с обоими:

- сигнал таймаута доходит до XHR как `init.signal` и отменяет его;
- каждая попытка сообщает прогресс с нуля: повторная отправка снова начинается с 0%;
- тело ответа, который повторяется, отменяется до чтения, поэтому прогресса загрузки он не даёт.

## По шагам

`http.post<Upload>('/api/files').body(file).onUploadProgress(render)` с `File` на 1 000 000 байт в браузере:

| Шаг | Что происходит |
| --- | --- |
| 1 | `FluentRequest` передаёт `{ onUploadProgress: render }` вместе с остальными опциями в `Http.send()` |
| 2 | `Kit.transport()` спрашивает плагин progress: есть слушатель отправки, `XMLHttpRequest` существует, URL это строка: `XhrTransport` |
| 3 | `xhr.open('POST', '/api/files')`, Content-Type не ставится (`Encoder` оставляет `Blob` браузеру), `xhr.send(file)` |
| 4 | браузер присылает `upload.onprogress`: `render({ loaded: 65536, total: 1000000, percent: 6 })`, … |
| 5 | последнее событие: `render({ loaded: 1000000, total: 1000000, percent: 100 })` |
| 6 | `onload`: 100% уже сообщены, больше ничего; ответ становится `Response` со статусом 201 |
| 7 | цепочка разбирает JSON-ответ: `{ data: Upload, error: null }` |

## Где это протестировано

| Что | Тесты |
| --- | --- |
| `Meter` | `tests/Unit/Transport/Meter/`: процент от известного размера, неизвестный размер, пустое тело, байт больше размера, `Content-Length`, его нет или он невалидный, сжатое тело, подсчёт кусков, ленивость, отмена, ошибка источника |
| `FetchTransport` | `tests/Unit/Transport/FetchTransport/`: без слушателя, загрузка с `Content-Length` и без, ничего до чтения тела, нет тела, статус и заголовки сохраняются, `fetch` отклонён, `fetch` клиента (`client-fetch`; `tests/Feature/Http/Http.fetch.progress`) |
| `XhrTransport` | `tests/Unit/Transport/XhrTransport/` с фейковым `XMLHttpRequest`: что открывается и отправляется, credentials, `Response`, 204, отправка с известным размером, размер из тела и 100% в конце, неизвестный размер, загрузка, сетевая ошибка, отмена, отменён заранее, потоковое тело |
| выбор транспорта | `tests/Unit/Root/Kit/Kit.transport.*` (`fetch` без слушателей, ошибка без плагина), `tests/Unit/Delivery/Delivery/Delivery.send.transport.*` с транспортом плагина: XHR для слушателя отправки, `fetch` для слушателя загрузки, нет XHR (Node), объект `Request`; `tests/Unit/Delivery/Retrying/Retrying.send.transport.progress`: повторы сообщают каждую попытку |
| объект запроса | `FluentRequest.onUploadProgress.*`, `FluentRequest.onDownloadProgress`; `Http.get.upload-progress.forbidden` (проверка на этапе компиляции); `Http.send.download-progress` |
| `http` против локального сервера | `tests/Feature/Http/Http.download-progress`, `Http.upload-progress` |
| по сети | `tests/Integration/Http/Http.get.download-progress`, `Http.get.download-progress.unknown`, `Http.post.upload-progress` (XHR из jsdom к локальному серверу) |
