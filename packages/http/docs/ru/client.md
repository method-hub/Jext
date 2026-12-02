# Общие настройки: `extend()`

[English version](../en/client.md)

API вызывают с одним и тем же базовым URL и одним и тем же токеном. `http.extend(options)` возвращает **новый**
клиент, каждый запрос которого несёт эти настройки, а клиент, на котором его вызвали, не меняется
([ADR 0007](../../adr/ru/0007-extend-timeout-retry.md)).

```ts
const api = http.extend({
    baseUrl: 'https://api.example.com/v2',
    headers: { Authorization: `Bearer ${token}` },
    timeout: 10_000,
    retry: 2,
});

await api.get<User[]>('/users'); // GET https://api.example.com/v2/users с токеном, 10 с на попытку, 2 повтора
await api.delete('/orders/7');

const admin = api.extend({ headers: { 'X-Role': 'admin' } }); // сохраняет baseUrl, токен, timeout и retry
```

## Файлы и что делает каждый

| Файл | Что это | Что делает | Кто использует |
| --- | --- | --- | --- |
| `src/Http.ts` | класс | `extend(options)` вливает опции в настройки этого клиента и возвращает `new Http(kit, settings)`, с `kit.with(use)`, если переданы плагины. `send()` применяет настройки. | вызывающий код |
| `src/Contract/ClientOptions.ts` | интерфейс | `{ baseUrl?, headers?, timeout?, retry?, dedupe?, cache?, hooks?, init?, fetch? }`; `extend()` ещё принимает `use`, плагины для установки ([Плагины](plugins.md)). | `extend()`, `Http` |
| `src/Request/BaseUrl.ts` | класс, статический | `resolve(base, url)`: склеивает базу и относительный URL через один слеш, абсолютный URL оставляет как есть. | `Http.send()` |

## Классы

```mermaid
classDiagram
    direction LR

    class Http {
        -Kit kit
        -ClientOptions defaults
        +extend(options) Http
        +send(url, init, options) Promise~Result~
        -deliver(url, init, options) Promise~Response~
    }

    class ClientOptions {
        <<interface>>
        baseUrl: string
        headers: HeadersInit
        timeout: number
        retry: Retry
    }

    class BaseUrl {
        +resolve(base, url)$ string
    }

    Http *-- ClientOptions : defaults
    Http ..> Http : extend() returns a new one
    Http ..> BaseUrl
    Http ..> Delivery : sends through
```

## Как сливаются настройки

| Настройка | `extend()` у клиента, где она уже есть | Запрос, который тоже её задаёт |
| --- | --- | --- |
| `baseUrl` | заменяется | — (абсолютный URL её пропускает) |
| `headers` | сливаются; заданный ещё раз заголовок побеждает | сливаются; побеждает заголовок запроса |
| `timeout` | заменяется | побеждает `.timeout(ms)`, `.timeout(0)` выключает |
| `retry` | заменяется | побеждает `.retry(n)`, `.retry(0)` выключает |
| `dedupe` | заменяется | побеждает `.dedupe()`, `.dedupe(false)` выключает |
| `cache` | заменяется | побеждает опция `cache` запроса, `cache: false` выключает |
| `hooks` | добавляются в конец: сначала хуки клиента, потом новые | — (хуки задаются только у клиента) |
| `init` (опции `fetch`) | сливаются по полям; заданное ещё раз поле побеждает | сливаются; побеждает `.init()` запроса, а его метод, тело, заголовки, сигнал и keepalive побеждают всегда |
| `fetch` | заменяется | — (задаётся только у клиента) |
| `use` | добавляются: плагины клиента остаются, повторно поставленный плагин пропускается | — (плагины ставятся только на клиент) |

```mermaid
flowchart LR
    H["http<br/>no settings"] -->|"extend({ baseUrl, headers: Authorization })"| A["api<br/>baseUrl, Authorization"]
    A -->|"extend({ headers: X-Role })"| B["admin<br/>baseUrl, Authorization, X-Role"]
    A -->|"extend({ baseUrl: v3 })"| C["v3<br/>baseUrl v3, Authorization"]
```

`http`, `api`, `admin` и `v3` это четыре клиента. У каждого свои настройки, и ни один не может изменить другой.
Общие у них только декодеры, а у них нет состояния; клиент с новыми плагинами получает новый `Kit`, собранный из них. У каждого свои `Inflight` и `Store`,
поэтому `dedupe` никогда не объединяет запросы двух клиентов, а `cache` никогда не отвечает одному клиенту ответом другого.

## Где применяются настройки: `send()`

Настройки применяются в `send()`, поэтому объект запроса и низкоуровневый `send()` ведут себя одинаково:

1. `BaseUrl.resolve(baseUrl, url)` для строки или `URL`. Объект `Request` отправляется как есть, без `baseUrl` и
   заголовков клиента (у него уже свои URL и заголовки); `timeout` и `retry` к нему всё равно применяются.
2. `init` клиента (`credentials`, `cache`, `dispatcher` на Node…) ложится под `RequestInit` запроса, потом
   заголовки клиента копируются в новый `Headers`, а заголовки `init` ставятся поверх.
3. Опции запроса ложатся поверх опций клиента одним spread, `{ ...client, ...request }`: побеждают `timeout`, `retry`,
   `dedupe`, `cache` запроса, а значения клиента действуют, когда такого ключа у запроса нет.
4. Результат получают хуки `beforeRequest`, запрос уходит (через sharing плагинов dedupe и cache, если они стоят), ответ получают хуки
   `afterResponse`: см. [Хуки и dedupe](hooks.md#хуки-и-dedupe-hooks-dedupe).

`http.sse()` проходит шаги 1, 2 и 4.

### Свой `fetch`

`http.extend({ fetch })` отправляет каждый запрос клиента через функцию с сигнатурой `fetch`: обёртку, которая пишет
логи или меряет время, заглушку в тесте без подмены `globalThis.fetch`, `fetch`, который фреймворк отдаёт странице.
`Kit.transport()` оборачивает её в `Transport` запроса без прогресса и вызывает как обычную функцию, поэтому можно
передать и сам глобальный `fetch`: при вызове как метода он бросает «Illegal invocation». `Http.exchange()`
(соединения `http.sse()` и `http.ndjson()`) тоже берёт её. Запрос со слушателем прогресса идёт через транспорт плагина
progress, `XMLHttpRequest`, а не через эту функцию.

```ts
const traced: Fetch = async (url, init) => {
    const started = performance.now();
    const response = await fetch(url, init);
    metrics.record(String(url), performance.now() - started);
    return response;
};
const api = http.extend({ fetch: traced, init: { credentials: 'include' } });
```

## `BaseUrl`: как склеивается URL

| `baseUrl` | URL запроса | Куда уйдёт |
| --- | --- | --- |
| `https://api.example.com/v2` | `/users` | `https://api.example.com/v2/users` |
| `https://api.example.com/v2/` | `/users` | `https://api.example.com/v2/users` |
| `https://api.example.com/v2/` | `users?page=2` | `https://api.example.com/v2/users?page=2` |
| `/api` | `/users` | `/api/users` |
| `https://api.example.com/v2` | `''` | `https://api.example.com/v2` |
| `https://api.example.com/v2` | `https://cdn.example.com/a.png` | `https://cdn.example.com/a.png` (абсолютный) |
| `https://api.example.com/v2` | `//cdn.example.com/a.png` | `//cdn.example.com/a.png` (абсолютный) |

Между частями ставится ровно один слеш. `new URL('/users', 'https://api.example.com/v2')` дал бы
`https://api.example.com/users` и потерял бы `/v2`; `BaseUrl` так не делает. Query запроса к моменту склейки уже
стоит в URL.

## Где это протестировано

| Что | Тесты |
| --- | --- |
| `BaseUrl` | `tests/Unit/Request/BaseUrl/`: относительный (таблица выше), абсолютный, без базы, пустой URL |
| `Http.extend` | `tests/Unit/Http/Http.extend.*`: базовый URL, абсолютный URL, заголовки вместе с заголовками запроса, вложенный клиент, замена базового URL, исходный клиент не меняется, timeout и `timeout(0)`, retry и `retry(0)`; `Http.send.extend` для низкоуровневого вызова |
| `http` против локального сервера | `tests/Feature/Http/Http.extend` |
| по сети | `tests/Integration/Http/Http.extend.base-url` (сервер видит путь и токен) |
