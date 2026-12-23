# Выбор формата: `.as()`

[English version](../en/formats.md)

По умолчанию формат берётся из ответа. Серверы ошибаются с Content-Type достаточно часто: JSON приходит как
`text/plain`, CSV как `application/octet-stream`, JSON-файл нужно сохранить именно файлом. `.as(format)` говорит
клиенту, что лежит в теле, и тип `data` следует за форматом
([ADR 0006](../../adr/ru/0006-format-and-schema.md)).

```ts
const api = http.extend({ use: [csv, binary] }); // в ядре json и text, остальные форматы добавляют плагины

const { data: rows } = await api.get('/report').as('csv'); // rows: string[][] | null, что бы ни говорил Content-Type
const { data: user } = await api.get<User>('/api/users/1').as('json'); // user: User, даже если пришло как text/plain
const { data: file } = await api.get('/api/users/1').as('blob'); // сырой JSON как Blob, для скачивания
```

`.as()` принимает только форматы установленных плагинов: `http.get(url).as('csv')` не компилируется, а вызов из
JavaScript получает `HttpError('No plugin adds "csv": …')`. Как ставятся плагины: [Плагины](plugins.md).

## Файлы и что делает каждый

| Файл | Что это | Что делает | Кто использует |
| --- | --- | --- | --- |
| `src/Contract/Format.ts` | интерфейс, тип | `Formats<T>`: по ключу на формат, значение это тип `data`. `Format` это объединение ключей: `'json' \| 'csv' \| …`. | `.as()`, `Picker`, `Decoding` |
| `src/Root/Picker.ts` | класс | Хранит по декодеру на каждый установленный формат и пустой декодер. `has(format)` говорит, установлен ли формат; `decode(response, format)` возвращает `null` для ответа без тела, иначе значение выбранного декодера. | `Kit` |
| `src/Contract/Decoding.ts` | интерфейс | `{ format?, schema? }`, часть `SendOptions` про разбор, третий аргумент `send()`. | `FluentRequest`, `Http` |
| `src/Root/Kit.ts` | класс | Собирает цепочку и `Picker` из одних и тех же экземпляров декодеров: ядра и установленных плагинов. `pick(response, format)` бросает `HttpError` с именем плагина, если формат не установлен. | `Http.send()` |

## Классы

```mermaid
classDiagram
    direction LR

    class FluentRequest~T~ {
        +as(format) FluentRequest
        -dispatch() Promise~Result~
    }

    class Http {
        -Kit kit
        +send(url, init, options) Promise~Result~
        -success(response, decoding) Promise~Result~
    }

    class Kit {
        -Root chain
        -Picker picker
        +decode(response) Promise~unknown~
        +pick(response, format) Promise~unknown~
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
    Http o-- Kit
    Kit o-- Picker
    Picker o-- "0..12" Decoder
    Decoding ..> Formats : format is a key of
    Bootstrap ..> Kit : builds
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
| `'response'` | нет: `Kit.pick()` возвращает сам ответ, в ядре | `Response` с непрочитанным телом |

`json`, `ndjson` и `xml` сохраняют `T`, потому что что внутри, знает только вызывающий код. Остальные всегда
разбираются в один и тот же тип, поэтому `T` заменяется. Именно это и написано в возвращаемом типе
`Chained<Formats<T>[K], E, F, B>`: взять карту `Formats` для этого `T` и прочитать ключ `K`, который должен быть
одной из установленных возможностей `F`.

```ts
http.get<User>(url).as('json'); // HttpRequest<User>
api.get<User>(url).as('csv'); // HttpRequest<string[][]>: User пропал
http.get<User>(url).as('yaml'); // не скомпилируется: 'yaml' это не Format
```

## Как решает `Picker`

```mermaid
flowchart TD
    S["Http.send(url, init, { format })"] --> F[fetch]
    F --> OK{response.ok?}
    OK -->|no| ER["Root.decode(response)<br/>error body by Content-Type,<br/>or Kit.pick() with errorAs"]
    OK -->|yes| HF{format given?}
    HF -->|no| RD["Root.decode(response)"]
    HF -->|yes| HP{"Kit: is the format installed?"}
    HP -->|no| TE["HttpError: No plugin adds the format"]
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
| `await api.get<User>(url).as('blob')` | `MediaParser.wrap()` | `Blob` на 23 байта, `type: 'text/plain'` |

Один объект запроса можно использовать для нескольких форматов, потому что `.as()` возвращает новый объект:

```ts
const report = api.get('/api/report').query({ year: 2026 });

const { data: rows } = await report.as('csv'); // string[][]
const { data: raw } = await report.as('text'); // string: второй запрос
```

## Что `.as()` не меняет

- **Ответы с ошибкой.** Тело 4xx или 5xx разбирает `Root` по Content-Type, как и раньше: API часто отвечает
  ошибками в JSON, даже когда данные в CSV. `error.data` сохраняет свой тип `E`. Его формат задаёт
  [`errorAs`](#формат-тела-ошибки-erroras).
- **Запрос.** `.as()` не добавляет заголовок `Accept`. Если серверу он нужен, добавьте его через
  `.headers({ Accept: 'text/csv' })`.
- **Цепочку.** `Root` и его порядок для запросов без `.as()` остаются прежними.

## Формат тела ошибки: `errorAs`

Если сервер отправляет ошибки в JSON как `text/plain`, в `error.data` попадает строка. `errorAs` называет формат тела
ошибки, у клиента или у одного запроса ([ADR 0034](../../adr/ru/0034-error-body-format.md)):

```ts
const api = http.extend({ baseUrl: 'https://api.example.com', errorAs: 'json' });

const { error } = await api.get<User, Problem>('/users/1'); // error.data: Problem | null
const { error: raw } = await api.get<User>('/users/1').errorAs('text'); // запрос важнее: string | null
```

Сервер отвечает `404`, `Content-Type: text/plain`, тело `{"message":"Not found"}`:

| Вызов | `error.data` |
| --- | --- |
| `http.get(url)` | `'{"message":"Not found"}'` |
| `http.get(url).errorAs('json')` | `{ message: 'Not found' }` |
| `http.get(url).as('json')` | `'{"message":"Not found"}'`: `.as()` относится к телу 2xx |

Тело, которое формат не может прочитать, например HTML-страница прокси для `json`, даёт `error.data: null`; `status` и
`response` остаются. `http.sse()` и `http.ndjson()` берут `errorAs` клиента, когда поток отклонён.

## Формат без своего плагина

В `Picker` лежат только форматы ядра (`json`, `text`) и установленных плагинов. Типы не дают вызвать `.as()` с
другим форматом; вызов из JavaScript получает `{ data: null, error: HttpError('No plugin adds "csv": install it with
http.extend({ use: [plugin] })') }`, и ни один декодер не вызывается. Без `.as()` решает цепочка, как и раньше, а
тело, чей декодер не установлен, достаётся `TextParser` (`text/*`, XML, NDJSON, urlencoded) или запасному
`ArrayBuffer` (картинки, PDF, octet-stream).

## Кодировка не UTF-8

Ядро читает любое текстовое тело как UTF-8, какой бы `charset` ни назвал его `Content-Type` (HTTP-FMT-11):
`Response.text()` и `JsonParser` знают только UTF-8, и декодеры плагинов читают тело так же. Старый сервер, который
отвечает `text/plain; charset=windows-1251`, даёт `'\uFFFD'` на месте каждой кириллической буквы.

Плагин charset ([ADR 0033](../../adr/ru/0033-charset-plugin.md)) даёт часть `recode`. `Kit.decode()` и `Kit.pick()`
передают ему ответ раньше, чем его увидят `Root` или `Picker`; без плагина ничего не ожидается через `await`:

```mermaid
sequenceDiagram
    participant Http
    participant Kit
    participant charset as charset.recode
    participant Root
    Http->>Kit: decode(response)
    Kit->>charset: recode(response)
    charset-->>Kit: new Response(text in UTF-8)
    Kit->>Root: decode(recoded, lastUntyped)
    Root-->>Http: data
```

1. `text/plain; charset=windows-1251` с байтами `CF F0 E8 E2 E5 F2` приходит в `recode()`.
2. `TextDecoder('windows-1251')` читает их как `'Привет'`.
3. `recode()` возвращает `new Response('Привет')` со статусом, заголовками, `charset=utf-8` и без `Content-Length`.
4. `Root` разбирает его как раньше: `TextParser` даёт `'Привет'`; JSON, XML, CSV и `decoder()` работают так же.

Ответ без кодировки или с UTF-8, без тела (204, HEAD), вложение и `.as('blob')` или `.as('arrayBuffer')` передаются
как пришли: файл сохраняет свои байты. Кодировка, которой не знает `TextDecoder`, бросает `RangeError`:
`{ data: null, error: HttpError('The response body could not be decoded') }` с ним в `cause`. `http.sse()` и
`http.ndjson()` читают свои потоки как UTF-8: стандарт SSE не допускает другого.

## Где это протестировано

| Что | Тесты |
| --- | --- |
| `Picker` | `tests/Unit/Root/Picker/`: выбранный декодер важнее Content-Type, пустое тело даёт `null` без его вызова, его ошибка передаётся дальше |
| `Http.send` с форматом | `tests/Unit/Http/Http.send.format.*`: разобрано, не разбирается, формат без плагина, тело ошибки по-прежнему определяется само; `tests/Unit/Root/Kit/Kit.pick.missing`, `tests/Feature/Http/Http.core.as` |
| `errorAs` | `tests/Unit/Http/Http.send.error-as.*`: у запроса, у клиента, запрос важнее клиента, тело 2xx, не разбирается, пустое; `tests/Unit/Request/FluentRequest/FluentRequest.errorAs.*`; `tests/Feature/Http/Http.error-as.client`, `Http.ndjson.stream.error-as` |
| `FluentRequest.as` | `tests/Unit/Request/FluentRequest/FluentRequest.as.*`: что доходит до `send()`, исходный объект не меняется, побеждает последний вызов, опции = цепочка, типы (`@ts-expect-error`) |
| `http` против локального сервера | `tests/Feature/Http/Http.as.*`: json, csv, text, blob, arrayBuffer, 204, HTML в `json` |
| по сети | `tests/Integration/Http/Http.get.as.json` |
| кодировка не UTF-8 | `tests/Unit/Root/Kit/Kit.decode.recode*`, `Kit.pick.recode*`; `tests/Feature/Http/Http.charset.*`: текст, JSON, XML, `.as('text')`, тело ошибки, без плагина, `.as('arrayBuffer')`, вложение, неизвестная кодировка, UTF-8 |

## Порядок цепочки

Побеждает первое совпадение, поэтому порядок это часть поведения. Причины для каждой позиции:
[ADR 0002](../../adr/ru/0002-built-in-parsers.md).

```mermaid
flowchart TD
    R([Response]) --> E["EmptyParser · 0"]
    E -->|no| J["JsonParser · 10"]
    J -->|no| X["XmlParser · 20 · xml"]
    X -->|no| U["UrlEncodedParser · 30 · form"]
    U -->|no| M["FormDataParser · 40 · form"]
    M -->|no| H["DomParser · 50 · html"]
    H -->|no| B["BinaryParser · 60 · binary"]
    B -->|no| A["BlobParser · 70 · binary"]
    A -->|no| N["NdjsonParser · 80 · ndjson"]
    N -->|no| C["CsvParser · 90 · csv"]
    C -->|no| S["SseParser · 100 · sse"]
    S -->|no| MD["MediaParser · 110 · binary"]
    MD -->|no| CU["CustomParser · 115 · decoder()"]
    CU -->|no| T["TextParser · 120"]
    T -->|no| F([ArrayBuffer])
```

Декодер, который ответил «да», завершает цепочку и возвращает своё значение (таблица ниже); стрелки показывают только
путь «нет». В каждом блоке ранг и плагин, который добавляет декодер: `Kit` сортирует по рангу, поэтому порядок один и
тот же, какие бы плагины ни стояли и в каком бы порядке их ни поставили. Без плагина его блоков просто нет.

| # | Декодер · ранг · плагин | Принимает | Возвращает |
| --- | --- | --- | --- |
| 1 | `EmptyParser` · 0 · ядро | статус 204, 205, 304, `Content-Length: 0`, ответ без тела (HEAD) | `null` |
| 2 | `JsonParser` · 10 · ядро | `application/json`, `*+json`, по типу до `;` целиком (`application/jsonl` и `application/jsonlines` не JSON); тело, которое парсится как JSON, если Content-Type нет: когда JSON последний декодер, который может взять такое тело, `readUntyped()` читает само тело один раз (не JSON: эти байты как `ArrayBuffer`); иначе копия читается один раз, и `wrap()` отдаёт это значение, а не парсит снова ([ADR 0031](../../adr/ru/0031-speed-for-core-bytes.md)) | разобранный JSON |
| 3 | `XmlParser` · 20 · `xml` | `application/xml`, `text/xml`, `*+xml` (SVG, Atom, SOAP…) | обычный объект (`fast-xml-parser`, атрибуты отбрасываются); некорректный документ сначала проверяется `XMLValidator` и бросает `SyntaxError`, поэтому результат это `HttpError` со статусом ответа |
| 4 | `UrlEncodedParser` · 30 · `form` | `application/x-www-form-urlencoded` | `URLSearchParams` |
| 5 | `FormDataParser` · 40 · `form` | `multipart/form-data` | `FormData` |
| 6 | `DomParser` · 50 · `html` | `text/html` | `Document` (нужен `DOMParser`: браузер или jsdom) |
| 7 | `BinaryParser` · 60 · `binary` | `application/octet-stream`, `application/binary` | `ArrayBuffer` |
| 8 | `BlobParser` · 70 · `binary` | `Content-Disposition: attachment` с любым типом, не пойманным выше | `Blob` |
| 9 | `NdjsonParser` · 80 · `ndjson` | `application/x-ndjson`, `application/ndjson`, `application/jsonlines`, `application/jsonl` | массив, по элементу на строку |
| 10 | `CsvParser` · 90 · `csv` | `text/csv`, `application/csv`, `text/tab-separated-values` | `string[][]` (кавычки по RFC 4180) |
| 11 | `SseParser` · 100 · `sse` | `text/event-stream`, по типу до `;` целиком | `AsyncIterable<ServerEvent>` |
| 12 | `MediaParser` · 110 · `binary` | `image/*`, `audio/*`, `video/*`, `font/*`, `application/pdf` | `Blob` |
| 13 | `CustomParser` · 115 · `decoder()` | то, на что `accepts()` приложения отвечает `true` | то, что возвращает `read()` |
| 14 | `TextParser` · 120 · ядро | `text/*`, `application/javascript`, `application/sql`; ещё XML, NDJSON и urlencoded, если их плагин не стоит | `string` |
| — | запасной вариант | всё остальное | `ArrayBuffer`, `null` для пустого тела |

Server-Sent Events читаются по мере поступления:

```ts
import { http, type ServerEvent } from '@metapraxis/jext-http';

const { data: events, error } = await http.extend({ use: [sse] }).send<AsyncIterable<ServerEvent>>('/api/events');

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

Приложение добавляет формат, не меняя пакет, через `decoder()`: см.
[Плагины › Формат приложения](plugins.md#формат-приложения-decoder). Шаги ниже добавляют парсер в сам пакет.

1. Создать `src/Parsers/<Name>Parser.ts`, реализующий `Decoder<T>`, по образцу существующего. `parse()` оставить
   синхронным, если ему не нужно читать тело. Декодер, который никогда не берёт ответ без Content-Type и Content-Disposition, задаёт
   `requiresContentType = true` (так делают все декодеры плагинов): `Kit` пропускает его, когда ищет последний декодер для тела без типа, и JSON перед ним
   читает такое тело один раз через `readUntyped()`, а не пробует копию.
2. Положить его в плагин: `plugins/<name>.ts` с `parsers: [{ decoder, rank, formats }]`, экспорт `Plugin<'<format>'>`
   с JSDoc и `@example`, строка в `plugins/all.ts`, `umd.ts`, `vite.config.ts` и в `exports` файла `package.json`.
   В ядро (`Bootstrap`) идёт только формат, нужный каждому приложению. Ранг выбрать осознанно: меньше, чем у всех
   декодеров, которые тоже приняли бы его ответы, и больше, чем у `BlobParser` (70), если вложение должно остаться
   файлом.
3. Формат, доступный через `.as()`, получает ключ в `Formats` (`src/Contract/Format.ts`) и в `Feature`.
4. Unit-тест `parse()` и `wrap()` на настоящем `Response`, без `fetch`: `tests/Unit/Parsers/<Name>Parser/`.
5. Feature-тест цепочки: `tests/Feature/Http/Http.<case>.test.ts`, `http.extend({ use: [plugin] })` против
   локального сервера.
6. Интеграционный тест: фикстура в `tests/Integration/__fixtures__/` и `tests/Integration/Http.<case>.test.ts` со
   своим локальным сервером.
7. Обновить таблицу и схему выше и таблицу [Плагинов](plugins.md) (на обоих языках), добавить changeset и написать
   ADR пакета, если парсер меняет то, что возвращается для уже существующего типа.
