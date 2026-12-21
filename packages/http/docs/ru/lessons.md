# Уроки: `examples/`

[English version](../en/lessons.md)

Каждый урок решает одну задачу шесть раз: через jext, `fetch`, `XMLHttpRequest`, axios, ky и ofetch. Варианты
обращаются к одному серверу уроков, а feature-тест проверяет, что все шесть вернули одно и то же значение, поэтому
сравнение на сайте не может незаметно стать неправдой ([ADR 0011](../../adr/ru/0011-lessons-compare-tools.md)).

## Файлы и что делает каждый

```text
examples/
├── README.md, RUADME.md      # список уроков по группам на английском и русском; из них сайт строит меню
├── package.json              # { "type": "module" }, чтобы Node запускал serve.ts и server.ts как ES-модули
├── api.ts                    # API = 'http://localhost:4000', адрес, из которого каждый вариант собирает URL;
│                             # useApi(origin) направляет уроки на другой сервер
├── server.ts                 # createLessonServer(fixtures): сервер node:http для уроков
├── serve.ts                  # npm run examples:serve -w @metapraxis/jext-http: поднимает этот сервер на порту 4000
├── __fixtures__/             # users.json, robots.txt, about.html, broken.json, report.csv, books.xml, events.ndjson,
│                             # logo.png, settings.json
└── NN.<subject>.<case>/      # один урок
    ├── en.md, ru.md          # объяснение; строка <!-- @variants --> превращается в шесть вкладок
    └── jext.ts, fetch.ts, xhr.ts, axios.ts, ky.ts, ofetch.ts   # export default async function run()
```

Имя папки следует правилу файлов тестов: каждая точка это уровень. `NN` задаёт порядок и группирует уроки по
десяткам: `0x` основы, `1x` тело запроса, `2x` ошибки, `3x` форматы, `4x` схемы, `5x` клиенты, `6x` надёжность
(повторы, отмена, объединение запросов), `7x` прогресс, `8x` Server-Sent Events. Вариант самодостаточен: он объявляет
свои типы и вспомогательные функции и импортирует только свой инструмент (для jext: ядро и плагины, нужные уроку,
которые ставятся через `http.extend({ use: [...] })` в начале файла), библиотеку схем урока (zod, valibot) и `API`,
так что вкладка на сайте показывает всё, что нужно читателю.

## Сервер уроков

`createLessonServer(fixtures)` возвращает сервер `node:http`, который ещё не слушает порт. Он ничего не меняет:
запись отвечает так, будто изменила пользователей, а следующий запрос снова видит фикстуру. Его единственное
состояние это счётчики попыток для уроков о надёжности, по одному на путь и параметр запроса `key`
(`count(exchange)`): вариант отправляет новый случайный ключ, поэтому шесть вариантов и повторные запуски никогда не
делят счётчик. Каждый ответ разрешает
любой источник, метод и заголовок (CORS), так что варианты работают и со страницы на другом порту.

| Маршрут | Ответ | Уроки |
| --- | --- | --- |
| `GET /users?role=&limit=` | пользователи из `users.json` с фильтром | 01, 02 |
| `GET /users/:id`, `HEAD /users/:id` | один пользователь или 404 `{ message }` | 06, 20, 40–42, 50 |
| `POST /users` | 201, JSON-тело со следующим id | 10 |
| `PUT /users/:id`, `PATCH /users/:id` | тело (для `PATCH` слитое с пользователем) | 14, 15 |
| `DELETE /users/:id` | 204 без тела | 16 |
| `GET /me` | первый пользователь при `Authorization: Bearer secret-token`, иначе 401 | 03, 51, 52 |
| `POST /login` | `{ token }` для `alice` / `wonderland` в URL-encoded форме, иначе 401 | 12, 52 |
| `POST /feedback`, `POST /files` | поля multipart или URL-encoded формы; файл как `{ name, size, type }` | 11, 13 |
| `GET /robots.txt`, `/about.html`, `/broken.json` | фикстура со своим `Content-Type` | 04, 05, 24 |
| `GET /reports/daily` | 500 с текстовым телом | 21 |
| `GET /drop` | закрывает соединение без ответа | 22 |
| `GET /slow` | отвечает через секунду | 23 |
| `GET /report.csv`, `/books.xml`, `/events.ndjson`, `/logo.png` | фикстура со своим `Content-Type` | 30–33 |
| `GET /export` | `report.csv` с `Content-Disposition: attachment` | 34 |
| `GET /settings` | `settings.json`, отправленный как `text/plain` | 35 |
| `GET /echo/headers` | `{ app, authorization }`: пришедшие заголовки `X-App` и `Authorization` | 51, 53 |
| `GET /flaky?key=` | 503 `{ message }` на первые две попытки ключа, затем `{ attempt }` | 60 |
| `GET /busy?key=` | 429 с `Retry-After: 1` на первую попытку ключа, затем `{ attempt }` | 61 |
| `GET /counter?key=` | `{ hits }`, число запросов с этим ключом, через 100 мс | 62, 63 |
| `POST /upload` | `{ received }`, число байтов в теле | 70 |
| `GET /download` | 256 КиБ `application/octet-stream` с `Content-Length` | 71 |
| `GET /events` | три события, затем конец потока | 80 |
| `GET /ticker` | событие `1`, затем обрыв соединения; с `Last-Event-ID: 1` события `2`, `3` и конец | 81 |
| `POST /chat` | `{ prompt }` → события с частями ответа в виде `{ text }` | 82 |
| `OPTIONS *` | CORS-preflight | 03, 10, 14–16 |

## Как проверяется урок

```mermaid
sequenceDiagram
    participant T as Examples.get.json.test.ts
    participant S as createLessonServer
    participant V as jext.ts … ofetch.ts
    T->>S: listen(0) in beforeAll
    T->>T: useApi(origin): API → http://127.0.0.1:port
    loop it.each over six variants
        T->>V: run()
        V->>S: the request of the lesson
        S-->>V: the answer from __fixtures__
        V-->>T: the value
        T->>T: expect(actual).toEqual(expected)
    end
    T->>S: close() in afterAll
```

1. Тест поднимает сервер на свободном порту, поэтому тесты уроков идут параллельно и никогда не сталкиваются с
   сервером, запущенным вручную на порту 4000.
2. `useApi(origin)` из `examples/api` записывает в `API` адрес этого сервера: без моков, как любой feature-тест
   (ADR 0014 репозитория). `API` — экспортированный `let`, живая привязка, поэтому варианты читают новый адрес, когда
   собирают URL, то есть после того, как `beforeAll` его задал.
3. `it.each` прогоняет шесть вариантов с одним ожидаемым значением, записанным в тесте. Одна упавшая вкладка роняет
   урок.
4. Тесты уроков начинаются с `// @vitest-environment jsdom-with-fetch`, поэтому идут в jsdom
   (`tests/support/jsdom-with-fetch.ts`), где есть `XMLHttpRequest`, а `fetch` берётся из Node.
   `XMLHttpRequest` из jsdom принимает только собственные `FormData`, `Blob` и `URLSearchParams` jsdom, поэтому уроки
   с формами (11, 13) дают вариантам XMLHttpRequest и axios классы jsdom, которые окружение хранит в `jsdomBodies`.
   В браузере каждый класс один, и ничего такого не нужно.
5. ky и ofetch публикуются только как ES-модули; Vitest загружает их как есть. `@metapraxis/jext-http` указывает на
   `packages/http/index.ts` через алиасы `vitest.config.ts` и `tsconfig.json`.
6. Урок о клиентах (5x) создаёт клиент при загрузке модуля (`axios.create({ baseURL: API })`), раньше, чем
   `beforeAll` задаст `API`. Его тест импортирует каждый вариант внутри `it`, когда сервер уже слушает:
   `` await import(`../../../examples/50.client.base-url/${file}`) ``.
7. Инструмент, который совсем не умеет решать задачу, возвращает `null`, а комментарий в его файле объясняет почему и
   чем воспользоваться. Тест отмечает его в третьем столбце, `[label, run, supported]`, и ждёт
   `supported ? value : null`. Такие вкладки есть только в уроке 70: fetch, ky и ofetch не сообщают о загрузке.
8. jsdom отличается от браузера в двух местах, которые встречаются в уроках. Он не даёт никакого события, когда
   соединение рвётся посреди ответа, поэтому `/ticker` обрывает поток испорченным чанком, который любой клиент,
   включая браузер, считает сетевой ошибкой. А его события загрузки не знают размера, поэтому урок 70 проверяет, что
   обработчик прогресса вызывался, а не процент. Ещё окружение копирует из Node `TransformStream`, который нужен ky для
   прогресса скачивания.

## На сайте

`website/scripts/collect.mjs` превращает `examples/README.md` в `/api/http/guide/`, `RUADME.md` в
`/ru/api/http/guide/`, а каждый `en.md` / `ru.md` в `/api/http/guide/NN-subject-case` (точки становятся дефисами:
точка в URL выглядела бы как расширение файла). Строку `<!-- @variants -->` он заменяет на `code-group` из шести
файлов в порядке jext, fetch, XMLHttpRequest, axios, ky, ofetch и строит меню «Уроки» из групп двух списков.
`npm run docs:check` падает, если у урока нет варианта, текста, строки-маркера, теста или строчки в `README.md` /
`RUADME.md`.

## Как добавить урок

1. Возьми следующий номер в его группе и имя по правилу точек: `25.error.forbidden`.
2. Добавь маршрут в `server.ts` и, если он отдаёт файл, файл в `__fixtures__`.
3. Напиши шесть вариантов. Каждый возвращает одно и то же значение; если инструменту для этого нужна опция не по
   умолчанию (`retry: 0` для ky и ofetch, `responseType` для axios), поставь её в варианте и объясни в тексте.
   Инструмент без нужной возможности делает это вручную, когда может (повторы, разбор потока); только если не может,
   его вариант возвращает `null` с комментарием, как описано выше. Урок, который считает запросы, отправляет новый
   `key` при каждом запуске. Каждый вариант явно обрабатывает сбой: статус ошибки превращается в
   `new Error('<status> <statusText>')`, ошибка без ответа пробрасывается как есть. jext бросает `error` (его
   сообщение уже строка статуса), fetch и XMLHttpRequest проверяют статус, axios, ky и ofetch оборачивают `run()` в
   `try` и превращают `AxiosError`, `HTTPError` или `FetchError` в `catch`. Ни одна вкладка не должна выглядеть
   короче за счёт спрятанной обработки ошибок.
4. Напиши `en.md` и `ru.md`: что отвечает сервер, строку `<!-- @variants -->`, затем «В чём разница», по пункту на
   инструмент, сверенному с его документацией или исходниками.
5. Добавь урок в `README.md` и `RUADME.md` в его группу.
6. Добавь `tests/Feature/Examples/Examples.<subject>.<case>.test.ts` с ожидаемым значением, запусти
   `npm run tests:feature` и `npm run docs:build`.
