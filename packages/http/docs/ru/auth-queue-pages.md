# Авторизация, очередь, страницы и моки: `auth`, `queue`, `.paginate()`, `mock()`

[English version](../en/auth-queue-pages.md)

Четыре плагина для того, что настоящее приложение добавляет вокруг запросов: токен, у которого кончается срок, API,
которое пускает лишь несколько запросов сразу, список, разбитый на страницы, и тесты, которые не должны ходить в сеть.
Каждый плагин это subpath export, поэтому приложение платит только за то, что импортирует
([ADR 0027](../../adr/ru/0027-auth-queue-paginate-mock-plugins.md), требования
[HTTP-CLI-10](../../spec/ru/client/HTTP-CLI-10.md), [HTTP-REL-15](../../spec/ru/reliability/HTTP-REL-15.md),
[HTTP-REQ-10](../../spec/ru/requests/HTTP-REQ-10.md), [HTTP-CLI-11](../../spec/ru/client/HTTP-CLI-11.md)).

```ts
import { http } from '@metapraxis/jext-http';
import { auth } from '@metapraxis/jext-http/auth';
import { queue } from '@metapraxis/jext-http/queue';
import { paginate } from '@metapraxis/jext-http/paginate';

const api = http.extend({
    baseUrl: 'https://api.example.com',
    use: [auth, queue, paginate],
    auth: { token: () => session.token, refresh: () => session.renew() },
    queue: { limit: 4, rate: { count: 10, per: 1000 } },
});

for await (const { data: users, error } of api.get<User[]>('/users').paginate()) {
    if (error) break;
    table.add(users);
}
```

## Файлы и что делает каждый

| Файл | Вид | Что делает | Кто использует |
| --- | --- | --- | --- |
| `src/Contract/Auth.ts` | интерфейс, тип | `Auth { token, refresh?, scheme? }`, `Token` | `ClientOptions.auth`, `Authorizer` |
| `src/Delivery/Authorizer.ts` | класс, плагин | `send(auth, request, send)` подписывает запрос, один раз обновляет токен после 401 и отправляет запрос ещё раз | плагин auth |
| `src/Contract/QueueOptions.ts` | интерфейсы | `QueueOptions { limit?, rate? }`, `Rate { count, per }` | `ClientOptions.queue`, `Queue` |
| `src/Delivery/Queue.ts` | класс, плагин | `Sharing`, который оборачивает `run`, поэтому запрос ждёт места, прежде чем дойти до сети; `hold()` придерживает и запросы группы с `rate` | плагин queue, `Group` |
| `src/Contract/Group.ts` | типы | `Grouped`, `Requests`, `GroupOptions`, `Outcome` и типы, которые переводят запросы в их данные и результаты | `Grouping`, `Group` |
| `src/Delivery/Group.ts` | класс, плагин | `run(mode, requests, options)` отправляет группу и заканчивает её как `all`, `allSettled`, `any` или `race` | плагин queue, `Http.all()` и остальные |
| `src/Contract/Pagination.ts` | интерфейс, типы | `Pagination<T> { next?, max? }`, `NextPage<T>`, `Page<T, E>` | `.paginate()`, `Pager` |
| `src/Delivery/Pager.ts` | класс, плагин | `walk(page, options)` отдаёт результат каждой страницы и находит следующую по `Link` или через `next()` | плагин paginate |
| `src/Contract/Mock.ts` | интерфейс, типы | `Routes`, `MockRequest { request, url, params }`, `MockAnswer`, `MockHandler` | `mock()`, `Mocker` |
| `src/Transport/Mocker.ts` | класс, плагин | `fetch(url, init)` отвечает первым подходящим маршрутом | `mock()` |
| `plugins/auth.ts`, `queue.ts`, `paginate.ts`, `mock.ts` | плагины | `Extension` каждого: `authorize`, `share` и `group`, `paginate`, `fetch` | `http.extend({ use })` |

Как ядро до них доходит: `Http.signed()` вызывает `kit.part('authorize', 'auth')`, когда у клиента есть `auth`;
`Kit.share()` ставит `Queue` в цепочку вместе с sharing плагинов dedupe и cache; `FluentRequest.paginate()` обращается к
отправителю (`Http.paginate()`), а тот вызывает `kit.part('paginate', 'paginate')`; `Kit.fetch()` отдаёт `fetch` из
`mock()` раньше `fetch` клиента и глобального.

```mermaid
classDiagram
    direction LR

    class Http {
        -Kit kit
        +paginate(page, options) AsyncIterable~Result~
        -signed(outgoing, send) Promise~Response~
        -hooked(outgoing, send) Promise~Response~
        -transmit(request, options) Promise~Response~
    }
    class Kit {
        +fetch(send) Fetch
        +share() Sharing
        +part(key, feature) Extension[key]
    }
    class Authorizer {
        +send(auth, request, send)$ Promise~Response~
        -renew(auth, response)$ Promise~void~
        -sign(auth, request, token)$ Outgoing
    }
    class Queue {
        -Sharing inner
        -waiting
        -starts
        -active
        +share(request, options, run) Promise~Response~
        +clear() void
    }
    class Pager {
        +walk(page, options)$ AsyncIterable~Result~
        -link(header)$ string
    }
    class Mocker {
        -Route[] routes
        +fetch(url, init) Promise~Response~
    }
    class FluentRequest {
        +paginate(options) AsyncIterable~Result~
        -at(url) FluentRequest
    }

    Http o-- Kit
    Kit ..> Authorizer : auth
    Kit ..> Queue : queue
    Kit ..> Pager : paginate
    Kit ..> Mocker : mock
    FluentRequest ..> Http : paginate
    Sharing <|.. Queue
```

## auth

`auth: { token, refresh, scheme }` подписывает каждый запрос клиента. `token()` спрашивается перед каждым запросом,
поэтому токен, обновлённый в другом месте (другая вкладка, форма входа), используется сразу; функция может вернуть
промис. `scheme` это слово перед токеном, по умолчанию `'Bearer'`.

```ts
const api = http.extend({
    use: [auth],
    auth: {
        token: () => localStorage.getItem('token'),
        refresh: async () => {
            const { data } = await http.post<{ token: string }>('/login/refresh').body({ refresh: refreshToken });
            localStorage.setItem('token', data?.token ?? '');
        },
    },
});
```

По шагам, `api.get('/me')` с просроченным токеном:

1. `Http.send()` → `deliver()` → `signed()`: у клиента есть `auth`, поэтому вызывается часть `authorize` с запросом
   после `baseUrl` и заголовков клиента (`prepare()`) и функцией, которая отправляет запрос через хуки.
2. `Authorizer.send()` копирует заголовки запроса. Запрос со своим `Authorization` (`Basic …` для одного вызова)
   отправляется как есть: токен не спрашивается, 401 возвращается.
3. `token()` даёт `'old'`; запрос уходит с `Authorization: Bearer old` через хуки (они видят подписанный запрос),
   очередь, повторы и транспорт. Сервер отвечает 401.
4. Статус 401, `refresh` задан, тело не `ReadableStream` (поток нельзя отправить дважды), значит запрос можно повторить.
   `token()` спрашивается снова: если он всё ещё `'old'`, его никто не обновил, пока запрос был в пути, и `renew()`
   вызывает `refresh()`.
5. `renew()` держит промис `refresh()` в `WeakMap` по объекту `auth`, пока тот не завершится. Три запроса, получившие
   401 одновременно, находят его там и ждут один и тот же промис: один вход на всех троих.
6. Тело 401 отменяется, `token()` даёт `'new'`, запрос подписывается заново (объект `Request` клонируется, чтобы его
   тело прочиталось ещё раз) и отправляется ещё раз. Ответ этого второго запроса и есть результат, даже если это 401:
   цикла нет.

```mermaid
sequenceDiagram
    participant H as Http.signed()
    participant A as Authorizer
    participant T as token() / refresh()
    participant S as хуки → сеть
    H->>A: send(auth, request, send)
    A->>T: token()
    T-->>A: old
    A->>S: Authorization: Bearer old
    S-->>A: 401
    A->>T: token() всё ещё old → refresh() (один на все ждущие 401)
    T-->>A: готово
    A->>T: token()
    T-->>A: new
    A->>S: Authorization: Bearer new
    S-->>A: 200
    A-->>H: 200
```

| Случай | Результат |
| --- | --- |
| `token()` возвращает `null`, `undefined` или `''` | запрос уходит без `Authorization` |
| 401 без `refresh` | результат это 401: `{ data: null, error }` с `error.status` 401 |
| `refresh()` бросает или отклоняется | `HttpError('The token could not be refreshed after a 401 response')`, статус 401, первый ответ, ошибка в `cause` |
| токен сменился, пока запрос был в пути | запрос отправляется ещё раз с ним, `refresh()` не вызывается |
| тело это `ReadableStream` | отправляется один раз, результат это 401 |
| `http.sse()` | каждое соединение подписывается и обновляется так же (`Http.exchange()` идёт через `signed()`) |

## queue

`queue: { limit, rate }` придерживает запросы одного клиента. `limit` это сколько запросов могут одновременно ждать
ответа; `rate: { count, per }` это сколько может стартовать за `per` мс. Остальные ждут в порядке поступления.

```ts
const api = http.extend({ use: [queue], queue: { limit: 2 } });

await Promise.all(ids.map((id) => api.get(`/users/${id}`))); // два в полёте, остальные ждут
```

`Queue` это `Sharing`, как у плагинов dedupe и cache, но сам на запрос не отвечает: он оборачивает `run`, последний
шаг перед сетью, и передаёт запрос дальше. Поэтому ответ из кэша или общий ответ dedupe никогда не занимает места,
в каком бы порядке ни стояли плагины в `use`.

1. `Queue.share()` убирает `queue` из опций (чтобы `Http.transmit()` видел, что опция обработана) и оборачивает `run`.
2. Когда запрос доходит до `run`, `enter()` ставит его в конец `waiting` и вызывает `pump()`.
3. `pump()` выбрасывает старты старше `rate.per`, затем запускает ждущие запросы с первого, пока активных меньше
   `limit` и за окно стартовало меньше `rate.count`. Если первый держит только частота, ставится таймер на момент, когда
   самый старый старт выйдет из окна.
4. Запрос выполняется. При `rate` метод `share()` ещё кладёт в опции `run` функцию `pace()`: плагин retry вызывает её
   перед каждой повторной попыткой, она ждёт, пока в окне есть место, и засчитывает старт, поэтому повторы никогда не
   отправляют на сервер больше запросов, чем позволяет частота (попытка это запрос к серверу; место в `limit` остаётся
   тем же).
5. Когда пришёл ответ или случилась ошибка, `hold()` возвращает место и снова вызывает `pump()`.
6. Сигнал, прерванный во время ожидания, убирает запрос из `waiting`; запрос отклоняется с причиной сигнала, как
   `fetch`, и место не занимает. Повтор, который ждёт в `pace()`, завершается так же.

Место держится до прихода заголовков ответа, а не до чтения тела. Повторы одного запроса остаются на его месте в `limit`, но каждый из них считается стартом для `rate`. У
каждого клиента, созданного через `extend()`, своя очередь.

### Группы: `all`, `allSettled`, `any`, `race`

Плагин queue добавляет клиенту ещё четыре метода, названные как методы `Promise`, для группы запросов, отправленных
разом ([ADR 0029](../../adr/ru/0029-request-groups.md)). Запросы приходят массивом, и тогда результаты идут кортежем,
или объектом, и тогда результаты лежат под его ключами:

```ts
const api = http.extend({ use: [queue] });

const { data, error } = await api.all({ user: api.get<User>('/me'), posts: api.get<Post[]>('/posts') });
if (!error) render(data.user.name, data.posts); // тип у каждого свой

const results = await api.allSettled(ids.map((id) => api.get<User>(`/users/${id}`)), { limit: 4, rate: { count: 10, per: 1000 } });
const { data: config } = await api.any([api.get<Config>(eu), api.get<Config>(us)]); // первый успех
```

| Метод | Заканчивается | Возвращает | Отменяет остальные |
| --- | --- | --- | --- |
| `all` | на первой ошибке или когда все запросы успешны | `{ data, error: null }` с данными в форме запросов или `{ data: null, error }` | да |
| `allSettled` | когда закончились все запросы | `{ data, error }` каждого запроса в форме запросов | нет |
| `any` | на первом успехе | его результат; если упали все, `HttpError` со статусом `0`, в `cause` которой список ошибок | да |
| `race` | на первом закончившемся запросе | его результат, успех или ошибку | да |

Опции группы: `limit` и `rate` придерживают эту группу (`queue` клиента по-прежнему действует на каждый запрос), `signal` и `timeout` отменяют всю группу, `onProgress(done, total)` вызывается каждый раз,
когда заканчивается запрос, пока у группы нет результата. Опции «не отменять остальные» нет: для этого есть
`allSettled`. Ничего не бросается, неудачная группа возвращает ошибку.

`Group` запускает `limit` воркеров (по одному на запрос, если лимита нет). Воркер берёт следующий запрос, отправляет
его и берёт новый, когда тот закончился, поэтому в пути не больше `limit` запросов и ни один не ждёт в очереди. С
`rate` каждый воркер ещё проходит `Queue.hold()` группы, который держит старты в пределах окна. Запрос http
отправляется через `FluentRequest.dispatch(signal)`: он добавляет сигнал группы к уже заданному, поэтому отменяет любой
из них; другой объект группы получает `.signal()`. Когда у группы есть результат, `finish()` прерывает этот сигнал:
запросы в пути заканчиваются со статусом `0`, а воркеры больше не берут запросов. Запрос, который бросил исключение
вместо результата, или отменённый, пока ждал `rate`, заканчивается так же, как `send()` заканчивает запрос,
отменённый в пути: `HttpError` со статусом `0`, «The request got no response» или «The request timed out».

## paginate

`.paginate()` превращает запрос в страницы списка:

```ts
const api = http.extend({ use: [paginate] });

// GitHub, GitLab: Link: <https://api.github.com/repositories/1/issues?page=2>; rel="next"
for await (const { data } of api.get<Issue[]>('/repos/o/r/issues').paginate({ max: 10 })) list.push(...(data ?? []));

// курсор в теле
const feed = api.get<Feed>('/feed').paginate({ next: (page) => page.after && `/feed?after=${page.after}` });
```

1. `FluentRequest.paginate()` отдаёт `Http.paginate()` функцию `page(url?)`: без URL она возвращает сам запрос, с URL
   его копию по этому адресу (`at()`) с тем же методом, заголовками, телом и опциями, но без параметров `.query()`,
   потому что URL следующей страницы содержит свои.
2. `Pager.walk()` ждёт первую страницу и отдаёт её `{ data, error }`.
3. Обход заканчивается после ошибки (ошибка это последний отданный результат), после `max` страниц, когда
   следующей страницы нет или когда следующий URL уже был прочитан: API с ошибкой, у которого ссылки идут по кругу,
   заканчивает обход, а не шлёт запросы вечно (`Pager` хранит URL обхода в `Set`).
4. Следующий URL это `next(data, response)` или ссылка `rel="next"` из заголовка `Link` (`rel` может перечислять
   несколько отношений, `rel="next last"`). Относительный URL разрешается от URL страницы; у ответа, собранного в
   памяти, URL нет, и тогда относительный идёт через `baseUrl` клиента.
5. Ничего не отправляется, пока `for await` не попросит следующую страницу: `break` больше запросов не шлёт.

## mock

`mock(routes)` делает плагин, который отвечает на запросы клиента вместо сети:

```ts
import { mock } from '@metapraxis/jext-http/mock';

const api = http.extend({
    baseUrl: 'https://api.example.com',
    use: [
        mock({
            'GET /users': [{ id: 1, name: 'Alice' }], // JSON, статус 200
            'GET /users/:id': ({ params }) => ({ id: Number(params.id) }),
            'POST /users': async ({ request }) => Response.json(await request.json(), { status: 201 }),
            'GET https://auth.example.com/me': () => new Response(null, { status: 401 }),
            '/health': 'ok', // любой метод
        }),
    ],
});
```

- **Что подменяется.** Только `fetch`: `Kit.fetch()` отдаёт `fetch` мока раньше опции `fetch` клиента и глобального
  `fetch`. Всё остальное работает как в продакшене: `baseUrl`, заголовки, auth, хуки, очередь, повторы, таймауты и
  декодеры, поэтому тест проверяет настоящий клиент.
- **Маршруты.** `'METHOD /path'` или `'/path'` для любого метода; `:name` берёт один сегмент, раскодированный, в
  `params`; маршрут с `://` сравнивает и origin. Query не сравнивается: читайте его из `url`. Слеш в конце не важен.
  Отвечает первый подходящий маршрут.
- **Ответы.** `Response` возвращается как есть; `undefined` даёт пустой 204; любое другое значение уходит как JSON со
  статусом 200. Функция получает `{ request, url, params }` и возвращает одно из них, сразу или промисом.
- **Нет совпадения.** `HttpError('No mock for GET /posts')` со статусом 0: тест никогда не уходит в сеть по ошибке.
- **В Node.** Относительный URL клиента без `baseUrl` читается от `http://localhost`.
- У клиента один мок (по имени, как у любого плагина): для других маршрутов сделайте новый клиент от `http`. `mock()`
  это фабрика, как `decoder()`, поэтому его нет в `all`.

Урок [Обновить просроченный токен плагином auth](../../examples/54.client.auth.refresh-token/ru.md) показывает auth
рядом с fetch, XHR, axios, ky и ofetch.
