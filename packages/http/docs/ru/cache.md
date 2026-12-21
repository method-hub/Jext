# Кэш: опция `cache`

[English version](../en/cache.md)

Плагин cache хранит ответы GET-запросов в памяти, чтобы клиент не спрашивал сервер ещё раз о том, что получил только что.
`cache: { ttl, stale, limit }` на клиенте или `.cache()` и опция `cache` на одном запросе говорят, как долго:

```ts
import { cache } from '@metapraxis/jext-http/cache';

const api = http.extend({ use: [cache], cache: { ttl: 60_000, stale: 300_000 } });

await api.get('/users'); // с сервера
await api.get('/users'); // минуту из памяти, потом ещё пять минут сразу, пока запрос обновляет ответ
await api.get('/users').cache(false); // с сервера, сохранённый ответ остаётся; то же, что { cache: false }
await api.post('/users').body(user); // 2xx сбрасывает /users, /users?page=2 и /users/42
api.clearCache(); // пользователь вышел: ничего сохранённого больше не вернётся
```

Решения: [ADR 0018](../../adr/ru/0018-cache-plugin.md), [ADR 0020](../../adr/ru/0020-isolation-and-cancellation.md).
Требования: [HTTP-REL-07](../../spec/ru/reliability/HTTP-REL-07.md),
[HTTP-REL-08](../../spec/ru/reliability/HTTP-REL-08.md), [HTTP-REL-09](../../spec/ru/reliability/HTTP-REL-09.md),
[HTTP-REL-10](../../spec/ru/reliability/HTTP-REL-10.md), [HTTP-REL-11](../../spec/ru/reliability/HTTP-REL-11.md).

## Файлы и что делает каждый

| Файл | Что делает |
| --- | --- |
| `src/Request/FluentRequest.ts`, `src/Contract/HttpRequest.ts` | `.cache()`, в типах через `RequestCache` только у клиента с плагином. |
| `plugins/cache.ts` | Плагин: `{ name: 'cache', share: (next) => new Store(next) }`, тип `Plugin<'cache'>`. |
| `src/Delivery/Store.ts` | `Store`, кэш одного клиента: отвечает из памяти, проверяет на сервере, сохраняет `200`, сбрасывает то, что устарело после изменения. |
| `src/Contract/Cache.ts` | `Cache`, опция: `ttl`, `stale`, `limit`. |
| `src/Contract/Sharing.ts` | `Sharing` и `Run`: что стоит между клиентом и сетью и как оно вызывает клиент обратно. |
| `src/Delivery/Inflight.ts` | Sharing плагина dedupe; `Store` тоже держит один, чтобы отправлять одно обновление на ключ. |
| `src/Root/Kit.ts` | `Kit.share()` выстраивает sharing установленных плагинов в цепочку. |
| `src/Http.ts` | `transmit()` отдаёт sharing каждый запрос и возвращает ошибку для опции, которую не обработал ни один плагин. |

## Классы

```mermaid
classDiagram
    class Sharing {
        <<interface>>
        +share(request, options, run) Promise~Response~
        +clear() void
    }
    class Store {
        -entries Map~string, Entry~
        -flight Inflight
        -next Sharing
        -generation number
        +share(request, options, run) Promise~Response~
        +clear() void
        -answer(lookup) Promise~Response~
        -ask(lookup, signal) Promise~Response~
        -save(lookup, response) Promise~Response~
        -change(url, sent) Promise~Response~
        -drop(path) void
        +path(url)$ string
        -validators(sent, entry)$ Headers
        -copy(entry)$ Response
    }
    class Inflight {
        -next Sharing
        +share(request, options, run) Promise~Response~
        +key(url, init)$ string
        +clear() void
        +send(key, signal, start) Promise~Response~
    }
    class Kit {
        +share() Sharing
    }
    class Http {
        -sharing Sharing
        +clearCache() void
        -transmit(request, options) Promise~Response~
    }
    Sharing <|.. Store
    Sharing <|.. Inflight
    Store o-- Inflight : flight, one refresh per key
    Store o-- Sharing : next
    Kit ..> Sharing : chains share(next)
    Http o-- Sharing
```

## Цепочка sharing

Sharing — это то, что плагин ставит между клиентом и сетью. `Extension.share` получает sharing плагинов, установленных
раньше, `next`, а `Kit.share()` сворачивает их в порядке `use`, так что последний установленный стоит впереди:

```mermaid
flowchart LR
    T["Http.transmit()"] -->|sharing installed| S1["Store.share()<br/>(cache, installed last)"]
    S1 -->|"options without cache"| S2["Inflight.share()<br/>(dedupe)"]
    S2 -->|"dedupe: false"| R["run(init, options)"]
    T -->|no sharing| R
    R --> C{"dedupe or cache<br/>still on?"}
    C -->|yes| M["Kit.missing(feature)"]
    C -->|no| D["Delivery.send()"]
```

Каждый sharing передаёт запрос дальше со своей опцией выключенной: `Inflight` с `dedupe: false`, `Store` без `cache`.
`run` у `Http` получает опции, которые до него дошли, поэтому включённая опция значит, что её не обработал ни один
плагин, и запрос возвращает `No plugin adds "<feature>"`, ничего не отправив. Из JavaScript `cache` можно передать без
плагина; TypeScript даёт опции тип `never`.

`Http.send()` собирает опции запроса как `{ ...client, ...request }`, поэтому `cache` клиента доходит до sharing без
кода в ядре, а `.cache(false)` на запросе его выключает.

## Как `Store` отвечает на GET

```mermaid
flowchart TD
    A["share(): GET, string URL,<br/>no progress, cache set"] --> K["key = Inflight.key(url, init)<br/>method, URL, headers,<br/>credentials, mode, cache, redirect"]
    K --> X{"signal aborted?"}
    X -->|yes| Y["the reason of the signal<br/>no copy, no request"]
    X -->|no| E{"stored entry?"}
    E -->|"age < ttl"| F["copy of the entry<br/>no request"]
    E -->|"age < ttl + stale"| S["copy of the entry at once<br/>+ ask() in the background"]
    E -->|"older, or none"| W["ask() and wait"]
    W --> V["If-None-Match, If-Modified-Since<br/>from the entry, unless the request sets them"]
    V --> N{"status"}
    N -->|"304 and an entry"| U["entry.time = now<br/>copy of the entry"]
    N -->|"200 without no-store,<br/>no change or clear since asked"| P["save(): body of a clone as ArrayBuffer,<br/>status, headers; drop the oldest over limit;<br/>the response itself to the caller"]
    N -->|"200 with no-store"| D["the entry is dropped<br/>the response as it is"]
    N -->|"anything else"| O["the response as it is"]
```

1. `share()` пропускает GET со строковым URL без слушателя прогресса, когда задан `cache`. HEAD, OPTIONS, GET объектом
   `Request` или со слушателем идут дальше без изменений. POST, PUT, PATCH или DELETE идут дальше и, получив 2xx,
   сбрасывают сохранённые ответы (ниже), как бы они ни были отправлены: со строковым URL, объектом `Request` (метод и
   URL берутся из него) или со слушателем прогресса.
2. Ключ — это `Inflight.key()`: метод, URL с query, заголовки после хуков `beforeRequest` и `credentials`, `mode`,
   `cache`, `redirect` у `fetch`, так что два пользователя с разным `Authorization`, или запрос с cookie и запрос без
   них, никогда не получат один ответ. Запрос, сигнал которого уже отменён, сразу падает с причиной сигнала, даже
   если есть свежий ответ: как и без кэша.
3. Свежая запись (`age < ttl`) сразу даёт копию. Устаревшая (`age < ttl + stale`) сразу даёт копию и запускает `ask()`
   без сигнала вызывающего; неудачное обновление игнорируется, и запись остаётся.
4. Иначе вызывающий ждёт `ask()`. Обновления одного ключа идут через `this.flight`, свой `Inflight` хранилища: сервер
   получает один запрос, а вызывающий, который отменил запрос, останавливает только своё ожидание.
5. `ask()` добавляет валидаторы сохранённого ответа и отправляет запрос в `next` или в `run`, с повторами и таймаутом
   как обычно. `304` при наличии записи обновляет её время и возвращает копию со статусом 200. `200` без
   `Cache-Control: no-store` сохраняется: тело читается из `response.clone()` в `ArrayBuffer`, а вызывающему
   возвращается сам ответ, с его `url` и `redirected`; новая запись встаёт в конец `Map`, а первые уходят, пока записей
   больше `limit` (100). `200` с `no-store` удаляет запись своего ключа: сервер сказал не хранить, поэтому больший `ttl`
   потом не вернёт старую. Любой другой ответ возвращается как есть, а неудачное обновление запись не трогает.
6. `ask()` запоминает `generation` перед отправкой. Изменение (`drop()`) и `clearCache()` её увеличивают, поэтому ответ,
   запрошенный до них, возвращается вызывающему, но не сохраняется: GET, отправленный до POST и получивший ответ после
   него, может нести старые данные.
7. Вызывающий, которому ответили из памяти, получает `new Response(body.slice(0), { status, statusText, headers })`:
   тело можно прочитать только один раз.

## Что сбрасывает изменение

POST, PUT, PATCH или DELETE, получивший 2xx, вызывает `drop()` со своим путём: URL без query, фрагмента и слэша в конце
(`Store.path()`; в браузере относительный URL сначала становится абсолютным, поэтому `/users` и URL объекта `Request`
дают один путь). Запись сбрасывается, когда её путь тот же, ниже или выше, а поколение растёт, поэтому GET старых
данных, ещё идущий по сети, не сохранится:

| Запрос | Сбрасывается | Остаётся |
| --- | --- | --- |
| `POST /users` | `/users`, `/users?page=2`, `/users/42` | `/posts` |
| `DELETE /users/42` | `/users/42`, `/users/42/posts`, `/users` | `/users/7`, `/posts` |
| `PATCH /users/42` с 409 | ничего | всё |

## Что хранится и что нет

| Случай | Результат |
| --- | --- |
| GET с `cache` в пределах `ttl` | запроса нет, копия сохранённого ответа, `response.status` 200 |
| в пределах `ttl + stale` | сохранённая копия сразу, один запрос обновляет её в фоне |
| позже, с `ETag` или `Last-Modified` | запрос с `If-None-Match`, `If-Modified-Since`; `304` даёт сохранённое тело |
| 201, 204, 404, 500 | не хранится, запись остаётся |
| 200 с `Cache-Control: no-store` | не хранится, и запись его ключа удаляется |
| GET, отправленный до POST на его путь и получивший ответ после | возвращается вызывающему, не хранится |
| тот же URL с другими заголовками или query | другая запись |
| тот же URL с другими `credentials`, `mode`, `cache` или `redirect` | другая запись |
| сигнал уже отменён | `HttpError` со статусом `0` и причиной сигнала в `cause`, и при попадании тоже |
| `api.clearCache()` | ничего сохранённого больше не вернётся; запрос в полёте ответит своему вызывающему, но не сохранится |
| `.cache(false)` на запросе или без `cache` | сервер, сохранённый ответ остаётся |
| HEAD или GET объектом `Request` или со слушателем прогресса | сервер, никогда не хранится |
| POST объектом `Request` или со слушателем прогресса | сбрасывает сохранённые ответы своего пути, как любой POST |
| первый ответ сервера | вызывающий получает его как есть: `url`, `redirected`, `type` |
| два клиента из `extend()` | у каждого свой `Store` |
| `cache` без плагина (JavaScript) | `HttpError('No plugin adds "cache": …')`, ничего не отправлено |

## Чего этот кэш не делает

Это кэш приложения с `ttl`, который выбирает приложение, а не HTTP-кэш из RFC 9111 (он есть у браузера под плагином):

- `Cache-Control: max-age`, `s-maxage`, `private`, `no-cache` и `Expires` не читаются: решают `ttl` и `stale`. Читается
  только `no-store`: такой ответ не сохраняется и удаляет запись своего ключа.
- `Vary` не читается: вместо этого ключ содержит все заголовки запроса, и запрос с другими заголовками это другая запись.
- Cookie в ключе нет ([ниже](#вход-и-выход-clearcache)).
- Копия из памяти это `new Response(body, { status, statusText, headers })`: её `url` равен `''`, `redirected` равен
  `false`, `type` равен `'default'`. Они есть только у первого ответа, того, что прислал сервер. Плагин эти свойства не
  подделывает.
- Ответы живут в памяти одного клиента: их не видят другие клиенты, вкладки и они не переживают перезапуск.

## Вход и выход: `clearCache()`

Ключ содержит заголовки, поэтому токен в `Authorization` разводит ответы двух пользователей. Cookie в ключе нет:
браузер добавляет их после плагина, и плагин их не видит. Поэтому у клиента с плагином cache есть `api.clearCache()`,
как `queryClient.clear()` у TanStack Query или `clearStore()` у Apollo:

```ts
const api = http.extend({ use: [cache], cache: { ttl: 60_000 }, init: { credentials: 'include' } });

await signOut();
api.clearCache(); // следующий api.get('/me') спросит сервер
```

- В браузере вызывайте его, когда пользователь входит или выходит.
- На сервере не делите один клиент с кэшем между пользователями: создавайте его на каждый входящий запрос.
- `clearCache()` вызывает `clear()` по цепочке sharing: `Store` удаляет записи, заменяет свой `Inflight` обновлений и
  увеличивает `generation`, поэтому обновление, отправленное до вызова, ответит своему вызывающему, но не сохранится;
  `Inflight` плагина dedupe забывает запросы в полёте.

Хуки работают вокруг кэша: `beforeRequest` до того, как взят ключ, `afterResponse` на копии, которую получает
вызывающий, в том числе из памяти. В браузере под плагином продолжает работать HTTP-кэш браузера: плагин экономит запрос
и разбор, кэш браузера экономит сеть.

## По шагам

`api = http.extend({ use: [cache], cache: { ttl: 60_000 } })`, сервер присылает `ETag: "v1"`:

| Шаг | Вызов | Что происходит |
| --- | --- | --- |
| 1 | `api.get('/users')` | записи нет: `ask()`, сервер даёт `200`, `save()` сохраняет тело и `ETag` |
| 2 | `api.get('/users')` через 10 с | `age < ttl`: копия, запроса нет |
| 3 | `api.get('/users')` через 2 мин | устарел: `ask()` с `If-None-Match: "v1"`, сервер даёт `304`, копия записи |
| 4 | `api.post('/users')` | `201`: `/users` сброшен |
| 5 | `api.get('/users')` | записи нет: сервер, новый `200` сохранён |

## Где это проверено

| Что | Тесты |
| --- | --- |
| `Store` | `tests/Unit/Delivery/Store/`: свежий, устаревший с обновлением в фоне, истёкший, `ETag` и `Last-Modified` с 304, не хранится (404, 201, `no-store`), выключен (нет `cache`, `false`, HEAD, `Request`, слушатель), изменение сбрасывает связанные пути, неудачное изменение их сохраняет, `limit`, одно обновление на два промаха, неудачное обновление сохраняет запись, `next` получает запрос без `cache`, `Store.path()` (и на странице), POST объектом `Request` или со слушателем сбрасывает, GET с ответом после POST не сохраняется, `no-store` удаляет запись, отменённый сигнал при попадании, `clear()`, обновление в полёте не сохраняется после `clear()`, `clear()` следующего sharing |
| объект запроса | `FluentRequest.cache`, `.off`, `.immutable`; типы: `Http.extend.use.types.cache` |
| `Kit` | `tests/Unit/Root/Kit/Kit.share.chain`: последний плагин впереди, с предыдущим как `next` |
| `Inflight` | `tests/Unit/Delivery/Inflight/Inflight.share.*`: объединяет только при включённом `dedupe` |
| `http` против локального сервера | `tests/Feature/Http/Http.cache` (один запрос на два), `.chain` (`.cache()`), `.etag` (304), `.stale`, `.change` (POST), `.off` (`cache: false`), `.dedupe` (оба плагина в любом порядке), `.dedupe.missing`, `.credentials` (с cookie и без), `.change.request` (POST объектом `Request`), `.change.race` (GET с ответом после POST), `.no-store`, `.redirect` (первый ответ сохраняет `url` и `redirected`), `.aborted` (попадание с отменённым сигналом), `.clear` (`clearCache()`), `Http.core.cache` (без плагина); типы: `Http.extend.use.types.clear-cache` |
| урок | `tests/Feature/Examples/Examples.cache.ttl`: `[1, 1]` у всех шести инструментов |
