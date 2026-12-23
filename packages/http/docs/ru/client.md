# Общие настройки: `extend()`

[English version](../en/client.md)

API вызывают с одним и тем же базовым URL и одним и тем же токеном. `http.extend(options)` возвращает **новый**
клиент, каждый запрос которого несёт эти настройки, а клиент, на котором его вызвали, не меняется
([ADR 0007](../../adr/ru/0007-extend-timeout-retry.md)).

```ts
import { retry } from '@metapraxis/jext-http/retry';

const api = http.extend({
    baseUrl: 'https://api.example.com/v2',
    headers: { Authorization: `Bearer ${token}` },
    timeout: 10_000,
    retry: 2, // опцию retry даёт плагин retry
    use: [retry],
});

await api.get<User[]>('/users'); // GET https://api.example.com/v2/users с токеном, 10 с на попытку, 2 повтора
await api.delete('/orders/7');

const admin = api.extend({ headers: { 'X-Role': 'admin' } }); // сохраняет baseUrl, токен, timeout и retry
```

## Файлы и что делает каждый

| Файл | Что это | Что делает | Кто использует |
| --- | --- | --- | --- |
| `src/Http.ts` | класс | `extend(options)` вливает опции в настройки этого клиента и возвращает `new Http(kit, settings)`, с `kit.with(use)`, если переданы плагины. `send()` применяет настройки. | вызывающий код |
| `src/Contract/ClientOptions.ts` | интерфейс | `{ baseUrl?, headers?, timeout?, retry?, dedupe?, cache?, hooks?, init?, fetch?, errorAs? }`; `extend()` ещё принимает `use`, плагины для установки ([Плагины](plugins.md)). | `extend()`, `Http` |
| `src/Request/BaseUrl.ts` | класс, статический | `resolve(base, url)`: склеивает базу и относительный URL через один слеш, абсолютный URL оставляет как есть. | `Http.send()` |
| `src/Request/SameOrigin.ts`, `plugins/same-origin.ts` | класс, статический; плагин | `guard(base, url)` бросает `HttpError` для абсолютного URL на другой origin; плагин отдаёт его `Kit` как свою часть `guard` | `Kit.part('guard')` из `Http.prepare()`, когда включён `sameOrigin` |

## Классы

```mermaid
classDiagram
    direction LR

    class Http {
        -Kit kit
        -ClientOptions defaults
        +extend(options) Http
        +send(url, init, options) Promise~Result~
        -transmit(request, options) Promise~Response~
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
| `headers` | сливаются; заданный ещё раз заголовок побеждает, `undefined` его убирает | сливаются; побеждает заголовок запроса, `undefined` убирает заголовок клиента |
| `timeout` | заменяется | побеждает `.timeout(ms)`, `.timeout(0)` выключает |
| `errorAs` | заменяется | `.errorAs(format)` важнее |
| `retry` (плагин retry) | заменяется | побеждает `.retry(n)`, `.retry(0)` выключает |
| `dedupe` | заменяется | побеждает `.dedupe()`, `.dedupe(false)` выключает |
| `cache` | заменяется | побеждает `.cache()`, `.cache(false)` выключает |
| `hooks` (плагин hooks) | добавляются в конец: сначала хуки клиента, потом новые | — (хуки задаются только у клиента) |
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
   заголовки клиента копируются в новый `Headers`, заголовки `init` ставятся поверх, а имена, которые запрос задал как
   `undefined`, удаляются ([Как убрать заголовок](requests.md#как-убрать-заголовок)).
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
(соединения `http.sse()` и `http.ndjson()`) тоже берёт её, как и `FetchTransport` плагина progress для запроса со
слушателем скачивания. Только слушатель загрузки на сервер идёт через `XMLHttpRequest`, а значит не через эту функцию.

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

## Абсолютный URL и заголовки клиента: плагин same-origin

Абсолютный URL обходит `baseUrl`, а запрос всё равно получает заголовки, `init` и хуки клиента. Поэтому
`Authorization` уходит туда, куда указывает URL, как в ky и axios. Для вызова другого своего API так и нужно, но если
URL пришёл извне (ссылка в ответе, параметр запроса, ввод пользователя), токен может попасть на чужой сервер. Именно
это axios исправил в 1.8.2 (CVE-2025-27152) опцией `allowAbsoluteUrls`.

Плагин same-origin добавляет опцию `sameOrigin` ([ADR 0021](../../adr/ru/0021-same-origin-plugin.md),
[HTTP-CLI-08](../../spec/ru/client/HTTP-CLI-08.md)):

```ts
import { sameOrigin } from '@metapraxis/jext-http/same-origin';

const api = http.extend({
    use: [sameOrigin],
    baseUrl: 'https://api.example.com/v2',
    headers: { Authorization: `Bearer ${token}` },
    sameOrigin: true,
});

await api.get('/users'); // https://api.example.com/v2/users
await api.get('https://api.example.com/v1/users'); // тот же origin: отправлен
await api.get(link); // link = 'https://evil.example.com/x': HttpError, статус 0, ничего не отправлено
```

| `baseUrl` | URL | Результат |
| --- | --- | --- |
| `https://api.example.com/v2` | `/users`, `users` | отправлен: относительный URL не уходит от базы |
| `https://api.example.com/v2` | `https://api.example.com/v1/users` | отправлен: та же схема, хост и порт |
| `https://api.example.com/v2` | `https://evil.example.com/x`, `http://api.example.com/x`, `https://api.example.com:8443/x`, `//evil.example.com/x`, `data:…` | `HttpError` со статусом `0`, не отправлен |
| `/api` или нет, в браузере | абсолютный URL | сравнивается с origin страницы |
| `/api` или нет, вне браузера | абсолютный URL | отклонён: сравнить не с чем |

- В отличие от `allowAbsoluteUrls: false` у axios, абсолютный URL на свой origin разрешён.
- `Http.prepare()` спрашивает `Kit.part('guard')` до хуков, поэтому проверка ничего не стоит, когда опция выключена, и
  касается и объекта `Request`, переданного в `send()`: заголовков клиента он не получает, но получает `init` клиента
  (`credentials: 'include'`).
- URL, который ставит хук `beforeRequest`, это код приложения, и он не проверяется.
- Без плагина у `sameOrigin` тип `never`, а из JavaScript опция даёт `HttpError('No plugin adds "sameOrigin": …')` до
  отправки.

## Где это протестировано

| Что | Тесты |
| --- | --- |
| `BaseUrl` | `tests/Unit/Request/BaseUrl/`: относительный (таблица выше), абсолютный, без базы, пустой URL |
| `Http.extend` | `tests/Unit/Http/Http.extend.*`: базовый URL, абсолютный URL, заголовки вместе с заголовками запроса, вложенный клиент, замена базового URL, исходный клиент не меняется, timeout и `timeout(0)`, retry и `retry(0)`; `Http.send.extend` для низкоуровневого вызова |
| `SameOrigin` | `tests/Unit/Request/SameOrigin/`: тот же origin, другой хост, схема, порт, URL без схемы, `data:`; без базы и с относительной базой вне браузера; origin страницы в jsdom; `guard` бросает ошибку со статусом `0` |
| `Kit.part` | `tests/Unit/Root/Kit/Kit.part.*`: проверка плагина, ошибка без него |
| `http` против локального сервера | `tests/Feature/Http/Http.extend`, `Http.same-origin` (другой origin: до сервера ничего не доходит), `.same` (свой origin), `.request` (объект `Request`), `.missing` (без плагина); типы: `Http.extend.use.types.same-origin` |
| по сети | `tests/Integration/Http/Http.extend.base-url` (сервер видит путь и токен) |
