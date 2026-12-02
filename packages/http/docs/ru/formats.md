# Выбор формата: `.as()`

[English version](../en/formats.md)

По умолчанию формат берётся из ответа. Серверы ошибаются с Content-Type достаточно часто: JSON приходит как
`text/plain`, CSV как `application/octet-stream`, JSON-файл нужно сохранить именно файлом. `.as(format)` говорит
клиенту, что лежит в теле, и тип `data` следует за форматом
([ADR 0006](../../adr/ru/0006-format-and-schema.md)).

```ts
const { data: rows } = await http.get('/report').as('csv'); // rows: string[][] | null, что бы ни говорил Content-Type
const { data: user } = await http.get<User>('/api/users/1').as('json'); // user: User, даже если пришло как text/plain
const { data: file } = await http.get('/api/users/1').as('blob'); // сырой JSON как Blob, для скачивания
```

## Файлы и что делает каждый

| Файл | Что это | Что делает | Кто использует |
| --- | --- | --- | --- |
| `src/Contract/Format.ts` | интерфейс, тип | `Formats<T>`: по ключу на формат, значение это тип `data`. `Format` это объединение ключей: `'json' \| 'csv' \| …`. | `.as()`, `Picker`, `Decoding` |
| `src/Root/Picker.ts` | класс | Хранит по декодеру на формат и пустой декодер. `decode(response, format)` возвращает `null` для ответа без тела, иначе значение выбранного декодера. | `Http.send()` |
| `src/Contract/Decoding.ts` | интерфейс | `{ format?, schema? }`, часть `SendOptions` про разбор, третий аргумент `send()`. | `FluentRequest`, `Http` |
| `src/Bootstrap.ts` | класс | Собирает `Picker` из тех же экземпляров декодеров, что и цепочку. | `index.ts` |

## Классы

```mermaid
classDiagram
    direction LR

    class FluentRequest~T~ {
        +as(format) FluentRequest
        -dispatch() Promise~Result~
    }

    class Http {
        -Chain parsers
        -Picker picker
        +send(url, init, options) Promise~Result~
        -success(response, decoding) Promise~Result~
        -pick(response, format) Promise~unknown~
    }

    class Picker {
        -Decoder empty
        -Record decoders
        +decode(response, format) Promise~unknown~
    }

    class Decoding {
        <<interface>>
        format: Format
        schema: StandardSchema
    }

    class Formats~T~ {
        <<interface>>
        json: T
        csv: string[][]
        blob: Blob
    }

    FluentRequest ..> Decoding : passes to send()
    Http ..> Decoding
    Http o-- Picker
    Picker o-- "12" Decoder
    Decoding ..> Formats : format is a key of
    Bootstrap ..> Picker : builds
```

На схеме три ключа `Formats` из одиннадцати, полный список в таблице ниже.

## Формат, его декодер и его тип

| `.as(…)` | Декодер | Тип `data` |
| --- | --- | --- |
| `'json'` | `JsonParser` | `T` запроса |
| `'ndjson'` | `NdjsonParser` | `T` запроса (это массив: пишите `get<Event[]>`) |
| `'xml'` | `XmlParser` | `T` запроса |
| `'html'` | `DomParser` | `Document` |
| `'text'` | `TextParser` | `string` |
| `'csv'` | `CsvParser` | `string[][]` (по табуляции, только если Content-Type `text/tab-separated-values`, иначе по запятым) |
| `'formData'` | `FormDataParser` | `FormData` |
| `'urlencoded'` | `UrlEncodedParser` | `URLSearchParams` |
| `'blob'` | `MediaParser` | `Blob` |
| `'arrayBuffer'` | `BinaryParser` | `ArrayBuffer` |
| `'sse'` | `SseParser` | `AsyncIterable<ServerEvent>` |

`json`, `ndjson` и `xml` сохраняют `T`, потому что что внутри, знает только вызывающий код. Остальные всегда
разбираются в один и тот же тип, поэтому `T` заменяется. Именно это и написано в возвращаемом типе
`HttpRequest<Formats<T>[F], E>`: взять карту `Formats` для этого `T` и прочитать ключ `F`.

```ts
http.get<User>(url).as('json'); // HttpRequest<User>
http.get<User>(url).as('csv'); // HttpRequest<string[][]>: User пропал
http.get<User>(url).as('yaml'); // не скомпилируется: 'yaml' это не Format
```

## Как решает `Picker`

```mermaid
flowchart TD
    S["Http.send(url, init, { format })"] --> F[fetch]
    F --> OK{response.ok?}
    OK -->|no| ER["Root.decode(response)<br/>error body by Content-Type"]
    OK -->|yes| HF{format given?}
    HF -->|no| RD["Root.decode(response)"]
    HF -->|yes| HP{Http has a Picker?}
    HP -->|no| TE["TypeError → HttpError"]
    HP -->|yes| E{"EmptyParser.parse()<br/>204, 205, 304, no body?"}
    E -->|yes| N["null"]
    E -->|no| D["decoders[format].wrap(response)"]
```

1. `Picker.decode()` собирает `Data` точно так же, как `Root` (Content-Type и Content-Disposition в нижнем
   регистре).
2. Сначала он спрашивает пустой декодер. У 204 нечего разбирать, поэтому `.as('json')` даёт `{ data: null,
   error: null }`, как и без `.as()`.
3. Иначе он сразу вызывает `wrap()` выбранного декодера. `parse()` этого декодера не вызывается: на вопрос «это
   мой ответ?» уже ответил вызывающий код.
4. Если тело не в этом формате, `wrap()` отклоняется (`SyntaxError` для HTML, отданного в `json`). `Http`
   ловит это как любую ошибку разбора: `{ data: null, error: HttpError('The response body could not be
   decoded', cause) }`.

## По шагам

Сервер отвечает `200`, `Content-Type: text/plain`, тело `{"id":1,"name":"Alice"}`.

| Вызов | Что происходит | `data` |
| --- | --- | --- |
| `await http.get<User>(url)` | `Root` опрашивает цепочку, `text/plain` берёт `TextParser` | `'{"id":1,"name":"Alice"}'` (строка, а не `User`) |
| `await http.get<User>(url).as('json')` | `FluentRequest` передаёт `{ format: 'json' }`, `Http` вызывает `Picker`, тот `JsonParser.wrap()` | `{ id: 1, name: 'Alice' }` |
| `await http.get<User>(url).as('text')` | `TextParser.wrap()` | `'{"id":1,"name":"Alice"}'`, тип `string` |
| `await http.get<User>(url).as('blob')` | `MediaParser.wrap()` | `Blob` на 23 байта, `type: 'text/plain'` |

Один объект запроса можно использовать для нескольких форматов, потому что `.as()` возвращает новый объект:

```ts
const report = http.get('/api/report').query({ year: 2026 });

const { data: rows } = await report.as('csv'); // string[][]
const { data: raw } = await report.as('text'); // string: второй запрос
```

## Что `.as()` не меняет

- **Ответы с ошибкой.** Тело 4xx или 5xx разбирает `Root` по Content-Type, как и раньше: API часто отвечает
  ошибками в JSON, даже когда данные в CSV. `error.data` сохраняет свой тип `E`.
- **Запрос.** `.as()` не добавляет заголовок `Accept`. Если серверу он нужен, добавьте его через
  `.headers({ Accept: 'text/csv' })`.
- **Цепочку.** `Root` и его порядок для запросов без `.as()` остаются прежними.

## `Http` без `Picker`

`new Http(chain)` без второго аргумента по-прежнему работает для запросов без `.as()`. Запрос с `.as()` вернёт
`HttpError` с `TypeError` в `cause`, где сказано, что декодеры для форматов не переданы. `Bootstrap` всегда
передаёт `Picker`, поэтому экспортированный `http` поддерживает все форматы.

## Где это протестировано

| Что | Тесты |
| --- | --- |
| `Picker` | `tests/Unit/Root/Picker/`: выбранный декодер важнее Content-Type, пустое тело даёт `null` без его вызова, его ошибка передаётся дальше |
| `Http.send` с форматом | `tests/Unit/Http/Http.send.format.*`: разобрано, не разбирается, нет `Picker`, тело ошибки по-прежнему определяется само |
| `FluentRequest.as` | `tests/Unit/Request/FluentRequest/FluentRequest.as.*`: что доходит до `send()`, исходный объект не меняется, побеждает последний вызов, опции = цепочка, типы (`@ts-expect-error`) |
| `http` против локального сервера | `tests/Feature/Http/Http.as.*`: json, csv, text, blob, arrayBuffer, 204, HTML в `json` |
| по сети | `tests/Integration/Http/Http.get.as.json` |

## Порядок цепочки

Побеждает первое совпадение, поэтому порядок это часть поведения. Причины для каждой позиции:
[ADR 0002](../../adr/ru/0002-built-in-parsers.md).

```mermaid
flowchart TD
    R([Response]) --> E[EmptyParser]
    E -->|no| J[JsonParser]
    J -->|no| X[XmlParser]
    X -->|no| U[UrlEncodedParser]
    U -->|no| M[FormDataParser]
    M -->|no| H[DomParser]
    H -->|no| B[BinaryParser]
    B -->|no| A[BlobParser]
    A -->|no| N[NdjsonParser]
    N -->|no| C[CsvParser]
    C -->|no| S[SseParser]
    S -->|no| MD[MediaParser]
    MD -->|no| T[TextParser]
    T -->|no| F([ArrayBuffer])
```

Декодер, который ответил «да», завершает цепочку и возвращает своё значение (таблица ниже); стрелки показывают только
путь «нет».

| # | Декодер | Принимает | Возвращает |
| --- | --- | --- | --- |
| 1 | `EmptyParser` | статус 204, 205, 304, `Content-Length: 0`, ответ без тела (HEAD) | `null` |
| 2 | `JsonParser` | `application/json`, `*+json`; тело, которое парсится как JSON, если Content-Type нет | разобранный JSON |
| 3 | `XmlParser` | `application/xml`, `text/xml`, `*+xml` (SVG, Atom, SOAP…) | обычный объект (`fast-xml-parser`, атрибуты отбрасываются) |
| 4 | `UrlEncodedParser` | `application/x-www-form-urlencoded` | `URLSearchParams` |
| 5 | `FormDataParser` | `multipart/form-data` | `FormData` |
| 6 | `DomParser` | `text/html` | `Document` (нужен `DOMParser`: браузер или jsdom) |
| 7 | `BinaryParser` | `application/octet-stream`, `application/binary` | `ArrayBuffer` |
| 8 | `BlobParser` | `Content-Disposition: attachment` с любым типом, не пойманным выше | `Blob` |
| 9 | `NdjsonParser` | `application/x-ndjson`, `application/ndjson`, `application/jsonlines`, `application/jsonl` | массив, по элементу на строку |
| 10 | `CsvParser` | `text/csv`, `application/csv`, `text/tab-separated-values` | `string[][]` (кавычки по RFC 4180) |
| 11 | `SseParser` | `text/event-stream` | `AsyncIterable<ServerEvent>` |
| 12 | `MediaParser` | `image/*`, `audio/*`, `video/*`, `font/*`, `application/pdf` | `Blob` |
| 13 | `TextParser` | `text/*`, `application/javascript`, `application/sql` | `string` |
| — | запасной вариант | всё остальное | `ArrayBuffer`, `null` для пустого тела |

Server-Sent Events читаются по мере поступления:

```ts
import { http, type ServerEvent } from '@metapraxis/jext-http';

const { data: events, error } = await http.send<AsyncIterable<ServerEvent>>('/api/events');

if (error) {
    throw error;
}

for await (const { event, data, id } of events) {
    console.log(event, data, id);
}
```

`ServerEvent` это `{ event, data, id, retry }`: `event` равен `message`, если сервер не прислал поле `event:`,
`data` склеивает все строки `data:` через `\n`, `id` это последний id в потоке, `retry` это число или `null`.
Чтобы переподключаться, отправлять POST с телом или разбирать JSON, используйте `http.sse()`: см.
[События сервера](streams.md#события-сервера-httpsse).

## Как добавить парсер

1. Создать `src/Parsers/<Name>Parser.ts`, реализующий `Decoder<T>`, по образцу существующего. `parse()` оставить
   синхронным, если ему не нужно читать тело.
2. Зарегистрировать его в `Bootstrap` на осознанной позиции: раньше всех декодеров, которые тоже приняли бы его
   ответы, и после `BlobParser`, если вложение должно остаться файлом.
3. Unit-тест `parse()` и `wrap()` на настоящем `Response`, без `fetch`: `tests/Unit/Parsers/<Name>Parser.test.ts`.
4. Feature-тест цепочки: `tests/Feature/Http/Http.<case>.test.ts`, `http` против локального сервера.
5. Интеграционный тест: фикстура в `tests/Integration/__fixtures__/` и `tests/Integration/Http.<case>.test.ts` со
   своим локальным сервером.
6. Обновить таблицу и схему выше (на обоих языках), CHANGELOG и написать ADR пакета, если парсер меняет то, что
   возвращается для уже существующего типа.
