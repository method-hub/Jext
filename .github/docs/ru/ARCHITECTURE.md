# Архитектура Jext

[English version](../en/ARCHITECTURE.md)

Как устроен репозиторий и монорепозиторий, что и когда запускается и почему всё настроено именно так.
Решения, стоящие за этим, записаны в [ADR](../adr/ru/README.md). Инструкции для ИИ-агентов лежат в
[`AGENTS.md`](../../../AGENTS.md).

## Структура репозитория

```text
/
├── AGENTS.md                 # инструкции для ИИ-агентов (единый источник)
├── scopes.yaml               # рабочие зоны: какие файлы может менять задача каждого scope коммита (ADR 0015)
├── CONTRIBUTING.md           # превью для участников, ссылки на .github/docs/{en,ru}/CONTRIBUTING.md
├── SECURITY.md               # как сообщить об уязвимости приватно
├── CLAUDE.md, GEMINI.md      # по одной строке: @AGENTS.md
├── .cursor/rules/            # правила Cursor, привязанные к маскам файлов
├── skills/                   # скилы для агентов, которые используют библиотеки Jext (http/: jext-http-*)
├── .claude-plugin/           # маркетплейс Claude Code: плагины jext и jext-http (скилы)
├── .github/
│   ├── docs/{en,ru}/         # документация для людей: README, CONTRIBUTING, ARCHITECTURE
│   ├── docs/adr/{en,ru}/     # решения, которые касаются всего репозитория, на английском и русском
│   ├── docs/spec/{en,ru}/    # требования ко всем пакетам: цель (скорость, размер, DX), код, тесты
│   ├── docs/{en,ru}/RELEASING.md # как устроены CI/CD и релизы
│   ├── ISSUE_TEMPLATE/       # формы bug и feature, пустые issue выключены
│   ├── scripts/              # changes.sh (какие проверки нужны), check-scope.mjs (файлы против зоны)
│   └── workflows/            # main.yml (CI), scope.yml, docs.yml (сайт → Pages), release.yml (npm)
├── .changeset/               # ожидающие поднятия версий для следующего релиза (Changesets, ADR 0008)
├── .husky/                   # git-хуки
├── packages/                 # npm workspaces
│   ├── collection/           # @metapraxis/jext-collection (активный)
│   ├── http/                 # @metapraxis/jext-http (активный)
│   └── jext/                 # @metapraxis/jext, агрегатор: index.ts реэкспортирует пакеты, plugins/ плагины http
├── website/                  # сайт документации, собранный из пакетов (см. ниже)
├── tests/                    # только межпакетные тесты
│   ├── Feature/              # пакеты вместе
│   ├── Browser/              # браузерные тесты между пакетами (Vitest + Playwright)
│   └── support/              # общее окружение тестов: jsdom с fetch, сервер браузерных тестов
├── examples/                 # как пакеты работают вместе вместо стандартного API (пока пусто)
├── vitest.config.ts          # unit, integration, feature, performance, size, scenario: по проекту Vitest на каждый
├── eslint.config.cjs         # flat config ESLint 9
├── .prettierrc.cjs, .editorconfig
├── commitlint.config.cjs
├── vitest.browser.config.ts  # браузерные тесты; `--mode scenario`: браузерные сценарии
└── tsconfig.json             # базовый конфиг TypeScript и алиасы путей (`npm run typecheck`)
```

Каждый активный пакет устроен одинаково:

```text
packages/<pkg>/
├── AGENTS.md, CLAUDE.md, GEMINI.md
├── README.md, RUADME.md      # readme на английском и на русском
├── CHANGELOG.md
├── adr/{en,ru}/              # решения, которые касаются только этого пакета (появляется с первым)
├── spec/{en,ru}/             # что пакет обязан уметь: папка на область, файл на требование
├── docs/{en,ru}/             # как устроен: README.md (обзор, главы) + файл на главу
├── examples/                 # уроки: одна задача через jext, fetch, XHR, axios, ky, ofetch (см. доки пакета)
├── src/
├── tests/{Unit,Integration,Feature,Browser,Performance,Size,Scenario}/
├── package.json, tsconfig.json, vite.config.ts
```

## Как работает монорепозиторий

Корневой `package.json` объявляет npm workspaces `packages/*`. Один `npm ci` ставит все пакеты в один `node_modules`
с одним `package-lock.json`. Инструменты (TypeScript, ESLint, Prettier, Vitest, Vite) живут в корне, поэтому все
пакеты проверяются одинаково. У каждого пакета свой `package.json`, своя версия и своя сборка Vite, публикуется он
как `@metapraxis/jext-<name>` (агрегатор как `@metapraxis/jext`, ADR 0008). `packages/jext` зависит от остальных по
версии: если версия пакета не совпадает, npm ищет его в реестре, и `npm install` падает.

## Почему работают импорты `@Collection/*`

Исходники импортируют модули пакета через алиасы, например `@Collection/Array/ArrayExtensions`. Алиас — не
возможность языка: каждый инструмент, читающий код, разрешает его сам, поэтому он объявлен в четырёх местах.

| Инструмент | Где                                                | Для чего                       |
| ---------- | -------------------------------------------------- | ------------------------------ |
| TypeScript | `tsconfig.json` → `compilerOptions.paths`          | проверка типов, IDE, ESLint    |
| Vitest     | `vitest.config.ts` → `alias`, `resolve.alias`      | все виды тестов (`vitest.browser.config.ts` импортирует его) |
| Vite       | `packages/<pkg>/vite.config.ts` → `resolve.alias`  | сборка пакета                  |
| Vite (UMD) | `packages/jext/vite.config.ts` → `resolve.alias`   | UMD-файл агрегатора, собранный из исходников всех пакетов |

Если алиаса нет в одном из них, ломается именно этот шаг: типы сходятся, а тесты падают, или тесты проходят, а
сборка падает.

Пути в `compilerOptions.paths` начинаются с `./` и отсчитываются от корневого `tsconfig.json`. `baseUrl` нет:
TypeScript 6 объявил его устаревшим, а TypeScript 7 его убирает.

Ещё корневой `tsconfig.json` задаёт `"types": ["node"]`, потому что TypeScript 6 больше не подключает все пакеты
`@types/*` сам: без этого у `node:http`, `Buffer` и `__dirname` в тестах и уроках нет типов, и правила ESLint,
которые смотрят на типы, ругаются на каждое их использование. `allowJs` выключен: в `packages/` только TypeScript, и
ESLint сообщает об ошибке на любой файл `.js`, `.mjs` или `.cjs` там. Конфиги и скрипты вне `packages/` могут
оставаться на JavaScript. `strict` включён для всего в `packages/`: исходников, тестов, уроков и конфигов.

Ещё два соответствия не являются алиасами исходников: `@metapraxis/jext-http` → `packages/http/index.ts` и
`@metapraxis/jext-collection` → `packages/collection/index.ts`. Они ведут имя пакета к его входному файлу, поэтому код, который
импортирует пакет по имени, как его пользователи, работает без сборки: уроки в `packages/http/examples` и агрегатор
`packages/jext/index.ts`. Они объявлены в `tsconfig.json`, `vitest.config.ts` и UMD-сборке
`packages/jext/vite.config.ts`; остальным сборкам пакетов они не нужны. Subpath-экспорты http устроены так же:
`@metapraxis/jext-http/<name>` → `packages/http/plugins/<name>.ts` в `tsconfig.json` и, регулярным выражением перед
остальными алиасами, в `vitest.config.ts`, поэтому тесты и уроки импортируют плагин так же, как приложение. Плагины
collection устроены так же: `@metapraxis/jext-collection/<name>` → `packages/collection/plugins/<name>.ts`.

## Тесты

Видов тестов семь ([ADR 0005](../adr/ru/0005-test-taxonomy.md), [ADR 0016](../adr/ru/0016-size-tests.md),
[ADR 0019](../adr/ru/0019-scenario-tests.md)), все на
Vitest ([ADR 0010](../adr/ru/0010-all-tests-vitest.md)). Перед тем как писать тест, прочитайте эталон его типа в
[TESTING.md](TESTING.md). Шесть из них — проекты корневого `vitest.config.ts`, они идут в Node;
у браузерных тестов свой конфиг.

| Вид         | Конфиг                                    | Где ищет                                      |
| ----------- | ----------------------------------------- | --------------------------------------------- |
| Unit        | `vitest.config.ts`, проект `unit`         | `packages/*/tests/Unit`                       |
| Integration | `vitest.config.ts`, проект `integration`  | `packages/*/tests/Integration`                |
| Feature     | `vitest.config.ts`, проект `feature`      | `tests/Feature`, `packages/*/tests/Feature`   |
| Browser     | `vitest.browser.config.ts`                | `tests/Browser`, `packages/*/tests/Browser`   |
| Performance | `vitest.config.ts`, проект `performance`  | `packages/*/tests/Performance/*.perf.test.ts` |
| Size        | `vitest.config.ts`, проект `size`         | `packages/*/tests/Size/**/*.size.test.ts`     |
| Scenario    | `vitest.config.ts`, проект `scenario`; `vitest.browser.config.ts --mode scenario` | `packages/*/tests/Scenario` (`Scenario/Browser` в браузере) |

- **Unit**: одна функция или класс в изоляции. Только внутри пакетов.
- **Integration**: пакет вместе с чем-то внешним. Для http это реальный запрос к локальному серверу на
  `node:http`, который поднимает сам тестовый файл и который отдаёт файлы из `tests/Integration/__fixtures__`.
  В интернет тесты не ходят.
- **Feature**: целый срез через публичный API, от вызова до результата, без моков
  ([ADR 0014](../adr/ru/0014-feature-tests-without-mocks.md)). Для http это `http` против локального сервера на
  `node:http`, который поднимает тестовый файл; для collection — `collection()` с разными типами значений; в корне —
  целые пакеты вместе (http получил данные, collection их обработала). Тесты уроков http тоже поднимают сервер
  уроков и направляют на него уроки через `useApi()`.
- **Browser**: то, что видно только в настоящем браузере: прогресс загрузки через `XMLHttpRequest`, потоки, UMD-файл
  в теге `<script>`. Эти тесты работают на Vitest Browser Mode
  ([ADR 0009](../adr/ru/0009-browser-tests-vitest.md)): Vitest отдаёт каждый тестовый файл через Vite, а Playwright
  открывает его в Chromium, Firefox и WebKit, так что проверяемый код выполняется в самом браузере, с его `fetch`,
  `XMLHttpRequest` и потоками.

  ```mermaid
  flowchart LR
      T[test file] --> V[Vite server<br/>vitest.browser.config.ts]
      V --> P[Playwright:<br/>Chromium, Firefox, WebKit]
      P -- requests --> E["/__test/echo<br/>tests/support/browser-server.ts"]
  ```

  Браузер не может поднять сервер на `node:http`, как интеграционные тесты, поэтому сам сервер Vite отвечает на
  `/__test/echo` с того же origin (без CORS). Он возвращает `{ method, path, headers, received }` (`received` — число
  байт тела), а `?status=`, `?type=` и `?body=` задают статус, Content-Type и тело. `npm run tests:browser` сначала
  собирает пакеты, потому что корневой тест загружает `packages/jext/dist/index.umd.js` ровно так, как его отдаёт
  unpkg. Локально `npx playwright install` один раз скачивает браузеры; `-- --project chromium` запускает один.
- **Performance**: замеряет и логирует время, чтобы сравнивать версии. Не входит в `npm run tests` и никогда не
  валит CI: на общих раннерах замеры шумные.
- **Size**: сколько пакет добавляет к приложению, рядом с конкурентами ([ADR 0016](../adr/ru/0016-size-tests.md),
  [ADR 0018](../adr/ru/0018-size-budgets.md)). Size-тест собирает точку входа через esbuild так, как приложение
  собирает её для браузера (bundle, minify, ESM), сжимает gzip с уровнем 9 и падает, если пакет больше бюджета из
  своей спецификации (http: ядро 4096 B, плагин 2048 B, всё вместе 12288 B), а без бюджета, если он не меньше
  конкурента. Пакет собирается из исходников через алиасы, а
  каждый конкурент — из `node_modules` тем импортом, который написало бы приложение, так что сборка не нужна. Файл
  выводит таблицу всех размеров, которые измерил. Размер точен на любом раннере, поэтому эти тесты валят CI (job
  `size`) и входят в `npm run tests`; `npm run tests:size` запускает только их, `tests:size:http` — для одного пакета.

  ```mermaid
  flowchart LR
      E["entry: export { http } from '@metapraxis/jext-http'"] --> B[esbuild<br/>bundle, minify, ESM, browser]
      C["entry: export { default } from 'ky'"] --> B
      B --> G[gzip level 9]
      G --> X{"ours < theirs?"}
      X -- no --> F[test fails, CI red]
  ```

- **Scenario**: публичное API под сбоями настоящего приложения разом ([ADR 0019](../adr/ru/0019-scenario-tests.md)):
  оборванный поток, зависший или врущий сервер, тысяча вызовов, убитый процесс, враждебное тело, пропавшая сеть в
  настоящем браузере. Сценарий лежит в `packages/<pkg>/tests/Scenario/<Group>/<Scenario>/<Scenario>.<invariant>.test.ts`,
  группа — вид сбоя (Integrity, Load, Network, Security, Formats, Streams, Lifecycle, Client, Browser), а файл
  начинается с комментария-шапки: что происходит, что должно выполняться, зачем, какие требования и плагины он
  покрывает. Он проверяет только Jext. `npm run tests:scenario` запускает Node-сценарии по одному файлу (они держат
  серверы и дочерние процессы), `npm run tests:scenario:browser` — браузерные в трёх браузерах; браузерный конфиг
  добавляет команду `setOffline`, которая обрывает запросы страницы к тестовому серверу, как пропавшая сеть. Они идут
  минуты и зависят от времени, поэтому не входят в `npm run tests`: `scenario.yml` запускает их только на pull request
  в `release` и на push в него, и красный сценарий блокирует релиз.

Vitest сам компилирует TypeScript и ES-модули (ky, ofetch) через Vite, поэтому настроек трансформации у тестов нет.
Тестовый файл импортирует `describe`, `it`, `expect` и `vi` из `'vitest'`; глобальных функций нет.
`npm run tests:guardian` запускает проекты `unit`, `integration` и `feature`; `npm test -w @metapraxis/jext-<pkg>` —
то же для одного пакета (`npm run tests:<pkg>` в корне, который передаёт папку пакета как фильтр).

Тесты идут в обычном Node: Fetch API (`fetch`, `Response`, `Blob`, потоки…) в нём есть, а DOM нет. Файл, которому
нужны `DOMParser` или `XMLHttpRequest` (HTML-парсер, XHR-транспорт, прогресс загрузки, все уроки), просит jsdom первой
строкой:

```ts
// @vitest-environment jsdom-with-fetch
```

Окружение с именем `jsdom-with-fetch` Vitest ищет как модуль `vitest-environment-jsdom-with-fetch`, а алиас с этим
именем в `vitest.config.ts` ведёт его к `tests/support/jsdom-with-fetch.ts`. Окружение запускает jsdom и возвращает
поверх него Fetch API из Node: в jsdom его нет, а http нужно и то и другое. `File` тоже берётся из Node: `FormData`
из Node превращает поле с файлом в `File` через глобальный класс, а с `File` из jsdom fetch отправляет тело короче,
чем его `Content-Length` (Node 24 такое отклоняет). Собственные `FormData`, `Blob` и
`URLSearchParams` jsdom оно сохраняет в `jsdomBodies`, потому что `XMLHttpRequest` из jsdom принимает только их; ими
пользуются уроки http с формами. jsdom включается явно, потому что он дорогой: весь прогон в jsdom шёл около четырёх
минут, а в Node с jsdom только для 51 файла, которым он нужен, — около 80 секунд.

```mermaid
flowchart LR
    F[test file] -->|no docblock| N[Node: Fetch API]
    F -->|"@vitest-environment jsdom-with-fetch"| J[tests/support/jsdom-with-fetch.ts]
    J --> D[jsdom: DOMParser, XMLHttpRequest]
    J --> N
```

### Файлы тестов

У всех видов тестов одна раскладка: папка на субъект и файл на сценарий,
`tests/<Type>/<Subject>/<Subject>.<method>.<case>.test.ts`. В файле один `describe` и один `it`, поэтому подготовку
можно держать в `beforeEach` (мок `fetch`) или `beforeAll` (локальный сервер), и она ничего не прячет.

Файл читается в том порядке, в котором выполняется: `describe` с субъектом и ожидаемым результатом, объявления,
потом `beforeAll`, `beforeEach`, `it` с условием, `afterEach`, `afterAll`. Внутри `it`: подготовка, пустая строка,
одна строка действия, пустая строка, проверки. Запрос http ленивый, поэтому он собирается в подготовке, а ждётся в
действии:

```ts
describe('http should decode the answer of the repeated request', () => {
    let server: Server;
    let origin: string;
    let requests = 0;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            requests += 1;
            const status = requests === 1 ? 503 : 200;
            response.writeHead(status, { 'Content-Type': 'application/json' }).end(status === 200 ? '[{"id":1}]' : '{}');
        });
        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the first answer is 503 and retry is on', async () => {
        const request = http.get<Array<{ id: number }>>(`${origin}/users`).retry({ limit: 1, delay: 0 });

        const result = await request;

        expect(result).toEqual({ data: [{ id: 1 }], error: null });
        expect(requests).toBe(2);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
```

```text
packages/http/tests/
├── Unit/Parsers/JsonParser/
│   ├── JsonParser.parse.accept.test.ts
│   ├── JsonParser.parse.reject.test.ts
│   └── JsonParser.wrap.reject.test.ts
├── Feature/Http/Http.csv.test.ts
└── Integration/Http/Http.send.connection-dropped.test.ts
```

Имена складываются в предложение в отчёте: `describe('<Subject>.<method> should <result>')` и `it('when <condition>')`
дают «JsonParser.parse should accept the response › when Content-Type is application/json». Каждая точка в имени
файла означает скоуп: сегменты идут от широкого к узкому (субъект, метод, потом всё более узкие случаи), а дефис
только соединяет слова внутри одного сегмента. `Http.attachment.csv.test.ts` читается как `Http` ›
`attachment` › `csv`, а `Http.send.connection-dropped.test.ts` как `Http` › `send` › один случай
`connection-dropped`. У каждого субъекта рядом с позитивными есть негативные кейсы, а дженерики в тестах объявляются явно (`send<{ id: number }>`).
Полные правила в `AGENTS.md`, раздел Tests. `npm run tests:http` и `npm run tests:collection` запускают тесты
одного пакета из корня.

## Сборка

| Команда                        | Инструмент   | Результат                                                 |
| ------------------------------ | ------------ | --------------------------------------------------------- |
| `npm run build` в пакете       | Vite         | `vite build`: `dist/index.{mjs,cjs}` + `dist/types/`; затем `vite build --mode umd`: `dist/index.umd.js` |
| `npm run packages:build`       | Vite         | то же для http, collection, затем jext                    |
| `npm run typecheck`            | tsc          | проверка типов `packages/` (исходники, тесты, уроки, конфиги); ничего не пишет |

Vite — единственный сборщик. Он собирает каждый пакет как библиотеку в два прохода, потому что двум видам
пользователей нужны разные файлы:

```mermaid
flowchart LR
    S[packages/&lt;pkg&gt;/index.ts] --> A[vite build]
    S --> B[vite build --mode umd]
    A --> M[index.mjs, index.cjs, types/<br/>dependencies external:<br/>npm installs them]
    B --> U[index.umd.js<br/>everything inside:<br/>a script tag installs nothing]
```

- Сборщик или Node читают `index.mjs` / `index.cjs`. npm уже поставил зависимости рядом с пакетом, поэтому они
  остаются внешними и не поставляются дважды.
- Браузер без сборщика подключает `index.umd.js` с unpkg или jsdelivr тегом `<script>`. Там ничего не установлено, а
  UMD сам загрузить зависимость не умеет, поэтому этот файл содержит всё: http несёт `fast-xml-parser`, а агрегатор —
  оба пакета, собранные из исходников. Один `<script>` с `@metapraxis/jext/dist/index.umd.js` даёт глобальный `Jext`
  (`Jext.collection(...)`, `Jext.http.get(...)` и все плагины http: `Jext.http.extend({ use: Jext.all })`).

UMD-проход сохраняет файлы первого (`emptyOutDir: false`) и типы не пишет.

Сборки пакетов — это то, что публикуется в npm ([RELEASING.md](RELEASING.md)). У каждого пакета свои
`tsconfig.json` (наследует корневой, `include` — это `index.ts` и `src`, так что тесты и уроки не попадают) и
`vite.config.ts`:

- точка входа — `index.ts`; `es` становится `index.mjs`, а `cjs` — `index.cjs`, так что Node понимает формат без поля
  `"type"`, а `umd` остаётся `index.umd.js` с глобальным именем (`JextHttp`, `JextCollection`, `Jext`). У http
  входов больше: по одному на плагин (`plugins/<name>.ts` → `dist/plugins/<name>.mjs`/`.cjs`, `dist/types/plugins/`),
  каждый это subpath-экспорт в `package.json`, а его UMD-файл собирается из `umd.ts`, ядра со всеми плагинами.
- http сокращает имена своих приватных членов во всех собранных файлах: `tooling/PrivateNames.ts` спрашивает у
  проверки типов TypeScript, какие имена `private` не использует ни одно другое свойство, ключ или строка, а плагин
  его `vite.config.ts` передаёт эту одну карту esbuild (`mangleProps` с `mangleCache`) для каждого чанка, так что ядро
  и плагины согласны. `vite build --mode size` собирает те же файлы без типов, для Size-тестов
  ([http ADR 0013](../../../packages/http/adr/ru/0013-private-names.md)).
- `vite-plugin-dts` пишет `dist/types/index.d.ts`, заменяя алиасы `@Http/*` / `@Collection/*` относительными путями.
- Зависимости времени выполнения остаются внешними в `index.mjs` и `index.cjs`: `fast-xml-parser` в http (необязательная
  peer-зависимость его плагина xml)
  ([ADR 0004](../adr/ru/0004-no-runtime-dependencies.md)), оба пакета в jext; `index.umd.js` содержит их внутри.
  tsconfig агрегатора очищает `paths`, так что его типы указывают на опубликованные пакеты, а не на их исходники;
  поэтому он собирается последним. Его UMD-проход, наоборот, ведёт имена пакетов, подпути плагинов и алиасы
  `@Http/*` / `@Collection/*` к исходникам.
- Агрегатор реэкспортирует плагины http под своим именем: `plugins/<name>.ts` — одна строка,
  `export { csv } from '@metapraxis/jext-http/csv'`, она собирается в `dist/plugins/<name>.mjs`/`.cjs` и
  экспортируется как `@metapraxis/jext/<name>`. Плагин остаётся внешним, поэтому приложение, которое импортирует и
  `@metapraxis/jext/csv`, и `@metapraxis/jext-http/csv`, получает один и тот же объект один раз. `umd.ts` — вход его
  UMD-файла, как в http.

## Что запускается автоматически

```mermaid
flowchart LR
    A[git commit] --> B[prepare-commit-msg<br/>adds Authored-by]
    B --> C[pre-commit<br/>lint-staged: eslint --fix + prettier]
    C --> D[commit-msg<br/>commitlint]
    D --> E[git push]
    E --> F[pre-push<br/>tests:guardian]
    F --> G[GitHub Actions<br/>main.yml, scope.yml, docs.yml, scenario.yml, release.yml]
```

- `lint-staged` проверяет только застейдженные файлы `packages/**/*.ts`.
- `commitlint` требует Conventional Commits со списками типов и скоупов из `commitlint.config.cjs`.
- `tests:guardian` — это unit + integration + feature: достаточно быстро для каждого push.
- Хуки работают только локально: каждый workflow задаёт `HUSKY: '0'`, поэтому `git push` внутри CI (релизная ветка
  changesets) не запускает тесты второй раз.
- GitHub Actions: `main.yml` (lint, prettier, typecheck, тесты, `pack:dry`) и `docs.yml` (сборка сайта)
  запускаются на push и pull request в `main` и `release`. `scope.yml` запускает `npm run scope:check` на каждом pull
  request и снова, когда меняются его заголовок или описание: изменённые файлы должны принадлежать зоне из заголовка
  в `scopes.yaml`, общему файлу нужна строка `Scope-exception: <путь> <зачем>` в описании
  ([ADR 0015](../adr/ru/0015-work-scopes.md)). `scenario.yml` запускает сценарные тесты только на pull request в
  `release` и на push в него ([ADR 0019](../adr/ru/0019-scenario-tests.md)). `release.yml` работает только в `release`: открывает релизный pull
  request в `release`, после его слияния публикует в npm и открывает pull request `release` → `main`; `docs.yml` выкладывает
  сайт на Pages. Ветки: работа идёт в `main`, релизы в `release`
  ([ADR 0020](../adr/ru/0020-main-and-release-branches.md)). Подробности: [RELEASING.md](RELEASING.md).

## JSDoc

Комментарии в коде это первый слой документации: редактор показывает их при наведении, а файлы `.d.ts` несут их
вместе с типами пользователям JavaScript. Из них же собирается справочник API
[сайта документации](#сайт-документации).

| Что | Что нужно |
| --- | --- |
| Каждый класс, интерфейс, псевдоним типа и метод, публичный или внутренний | `@summary`; `@description`, когда полезно |
| Метод или функция | `@param` на каждый параметр, `@returns`, если возвращает не `void`, `@throws` для намеренного исключения |
| Свойство интерфейса | однострочный `/** … */` |
| Публичный API: то, что экспортирует `packages/<pkg>/index.ts`, и методы интерфейсов, которые он возвращает | ещё и `@example`, 1–5 строк |
| Член класса, реализующий описанный член интерфейса | достаточно `/** @inheritDoc */` |

Типы в фигурных скобках не пишем (`@param {string} url`): в TypeScript они уже есть в сигнатуре, а скобки
устаревают при переименовании типа. Публичный метод перед удалением получает `@deprecated <чем заменить>`, а после
1.0.0 новый метод получает `@since <версия>`.

Теги идут в одном порядке: `@summary`, `@description`, `@template`, `@param`, `@returns`, `@throws`, `@deprecated`,
`@since`, `@example`, `@see`; его проверяет ESLint (`jsdoc/sort-tags`). Функция или метод со своими тестами закрывает
блок тегом `@see` с папкой этих тестов, простым путём от корня пакета:

```ts
/**
 * @summary Splits an array into chunks of `size` elements.
 *
 * @param array - The array to split.
 * @param size - The length of every chunk but the last.
 * @returns The chunks.
 *
 * @example
 * chunk([1, 2, 3], 2); // [[1, 2], [3]]
 *
 * @see tests/Unit/Array/Extensions/Units/chunk
 */
```

Путь — простой текст, а не `{@link}`: редакторы плохо разрешают ссылки в JSDoc, а путь читается и в подсказке.
`npm run docs:check` падает, если папки нет, поэтому перенесённые тесты не оставят мёртвый путь.

```ts
/**
 * @summary Limits the time one attempt may take; the request then ends with an `HttpError` with status `0`.
 *
 * @param ms - The time in milliseconds.
 * @returns A new request with the timeout.
 *
 * @example
 * const { error } = await http.get('/api/report').timeout(5000);
 */
timeout(ms: number): HttpRequest<T, E>;
```

Правила проверяет `eslint-plugin-jsdoc` в `eslint.config.cjs`, поэтому `npm run lint` и pre-commit хук падают, если
нет комментария, параметра, возвращаемого значения или `@summary`. `@example` обязателен только в файлах публичного
API, перечисленных там же: ESLint не знает, что экспортирует `index.ts`. Проверка включена для `packages/http` и
`packages/collection`; в collection публичный API это каждый класс лестницы обёрток, потому что его возвращает
`collection()`.

## Документация и решения

Четыре вида документов, каждый отвечает на свой вопрос:

| Документ | Отвечает на вопрос | Где лежит |
| --- | --- | --- |
| `ARCHITECTURE.md` | как устроено сейчас: структура, классы, поток данных, диаграммы | `.github/docs/{en,ru}/` для репозитория, `packages/<pkg>/docs/{en,ru}/` для пакета (`README.md` и файл на главу) |
| Спецификация | что пакет обязан уметь: требования `<PKG>-<AREA>-NN` с уровнем, статусом и тестами, которые их доказывают | `.github/docs/spec/{en,ru}/` для всех пакетов, `packages/<pkg>/spec/{en,ru}/` для пакета |
| ADR | почему устроено именно так, что отвергли и кто за это отвечает | `.github/docs/adr/{en,ru}/` для репозитория, `packages/<pkg>/adr/{en,ru}/` для пакета |
| `CHANGELOG.md` | что изменилось для пользователей пакета | `packages/<pkg>/CHANGELOG.md` |

ADR пишется только для решения, которое меняет архитектуру или способ использования проекта: структуру или
паттерны, границы пакетов, публичный API или возвращаемые типы, новую зависимость, выбор между реальными
альтернативами. Багфиксы, переименования, рефакторинг внутри модуля, правки линта, новые тесты и правки доков
ADR не получают. Решение, которое касается больше одного пакета, инструментов или процесса, кладётся в
`.github/docs/adr/`, остальное в `adr/` пакета. Нумерация в каждом месте своя, с `0001`. Принятые ADR не
редактируются: их заменяет новый.

В каждой папке ADR есть `en/` и `ru/` с одинаковыми именами файлов, как в `docs/{en,ru}/`. Английский текст
главный: если тексты расходятся, исправляется русский. Кроме статуса и даты, в шапке записи указаны ответственный
(`Owner`), то есть ник на GitHub и email человека, который принял решение и отвечает за него, и агент (`Agent`),
то есть ИИ-модель, которая предложила и написала запись, или `none`. Ответственный всегда человек. В принятой записи
можно менять только эти строки, статус и ссылку на другой язык ([ADR 0012](../adr/ru/0012-bilingual-adr-owner-and-agent.md)).

Для спецификации действуют те же правила языков. Новое поведение начинается с требования (`в плане`), становится
`сделано` вместе со ссылками на свои тесты, а изменение, которое ломает требование со статусом `сделано`, требует ADR
([ADR 0013](../adr/ru/0013-specifications.md)). Каждая область — папка с индексом, каждое требование — файл с его
номером в имени, так что у требования есть своя страница и ссылка на сайте. Как её писать: `AGENTS.md` ›
Specifications.

Если изменение затрагивает архитектурный концепт, соответствующий документ об устройстве обновляется на обоих языках
в том же изменении: `ARCHITECTURE.md` репозитория или глава пакета в `packages/<pkg>/docs/`.

## Сайт документации

Сайт собирается из файлов, которые и так лежат рядом с кодом, поэтому ничего не пишется дважды. `website/` это
приватный npm workspace (`jext-website`) с конфигами и скриптами; он никогда не публикуется.

| Адрес | Откуда берётся |
| --- | --- |
| `/` и `/ru/` | `.github/docs/{en,ru}/README.md` |
| `/api/`, `/dev/` (и `/ru/…`) | сгенерированные списки пакетов на сайте с первым абзацем каждого readme |
| `/api/<pkg>/` | `packages/<pkg>/README.md` |
| `/ru/api/<pkg>/` | `packages/<pkg>/RUADME.md`, русский readme (название выбрано намеренно) |
| `/api/<pkg>/guide/` (и `/ru/…`) | `packages/<pkg>/examples/`: `README.md` / `RUADME.md` как оглавление, `en.md` / `ru.md` каждого урока с шестью вариантами во вкладках |
| `/api/<pkg>/reference/` | JSDoc всего, что экспортирует `packages/<pkg>/index.ts`, через TypeDoc; только на английском |
| `/dev/<pkg>/` и `/ru/dev/<pkg>/` | `packages/<pkg>/docs/{en,ru}/`: `README.md` — сама страница, каждая глава — страница под ней (в порядке её списка), вместе с диаграммами Mermaid |
| `/dev/<pkg>/spec/` и `/ru/dev/<pkg>/spec/` | `packages/<pkg>/spec/{en,ru}/` |
| `/dev/<pkg>/adr/` и `/ru/dev/<pkg>/adr/` | `packages/<pkg>/adr/{en,ru}/` |
| `/dev/repo/` и `/ru/dev/repo/` | `.github/docs/{en,ru}/ARCHITECTURE.md`, `CONTRIBUTING.md`, `RELEASING.md`, `.github/docs/spec/{en,ru}/` и `.github/docs/adr/{en,ru}/` |

```text
website/
├── package.json              # jext-website: VitePress, TypeDoc и их плагины в devDependencies
├── site.config.mjs           # репозиторий, ветка, пакеты на сайте, базовый путь
├── typedoc.json              # справочник API: точки входа, проверки, вывод в .content
├── tsconfig.typedoc.json     # корневой tsconfig с алиасами пакетов, для TypeDoc
├── typedoc/summary.mjs       # плагин TypeDoc: показывает @summary как описание страницы
├── scripts/collect.mjs       # копирует и переписывает markdown, пишет индексы и меню
├── .vitepress/config.mts     # VitePress: локали en/ru, меню, локальный поиск, Mermaid
└── .content/                 # генерируется, git его игнорирует: страницы, которые собирает VitePress
```

`npm run docs:build` выполняет четыре шага:

```mermaid
flowchart LR
    A[collect.mjs --check<br/>required files, en/ru parity] --> B[typedoc<br/>JSDoc → .content/api/pkg/reference]
    B --> C[collect.mjs<br/>markdown → .content, sidebars.json]
    C --> D[vitepress build<br/>.content → .vitepress/dist]
```

1. **check** падает, если у пакета из `site.config.mjs` нет `index.ts`, `README.md`, `RUADME.md`,
   `docs/{en,ru}/README.md`, `adr/{en,ru}/README.md` или `spec/{en,ru}/README.md`, если у файла из `en/` нет
   пары в `ru/` (в `.github/docs`, его `adr/` и `spec/` и в `docs/`, `adr/` и `spec/` каждого пакета, включая
   подпапки), если индекс спецификации не совпадает с её файлами (требования нет в таблице области, другие заголовок,
   уровень или статус, неверные счётчики в верхней таблице), или если у урока
   нет варианта, текста, строки `<!-- @variants -->`, feature-теста или строчки в оглавлении уроков.
2. **typedoc** пишет markdown-страницы справочника. Проверки строгие: тип, который использует публичный API, но
   не экспортирован из `index.ts`, битый `{@link}` или экспорт без комментария это ошибка, а не предупреждение.
   TypeDoc не показывает `@summary`, поэтому `typedoc/summary.mjs` переносит его в описание комментария.
3. **collect** раскладывает документы по адресам и переписывает их: строка `[Русская версия](…)` /
   `[English version](…)` убирается (на сайте есть переключатель языка), относительная ссылка на другой документ
   становится ссылкой на его страницу, ссылка на любой другой файл репозитория становится ссылкой на GitHub.
   Абсолютная ссылка на GitHub на собранный документ (так ссылается README пакета, чтобы ссылки работали на npm)
   тоже становится ссылкой на его страницу. В уроке
   строка `<!-- @variants -->` превращается в `code-group`, где файлы шести вариантов стоят вкладками.
   Ссылка на несуществующий файл остаётся как есть, и VitePress роняет сборку на ней как на мёртвой ссылке.
4. **vitepress build** превращает `.content` в статический HTML с поиском и диаграммами.

Три команды:

| Команда | Когда | Что происходит |
| --- | --- | --- |
| `npm run docs:dev` | пока пишешь доки | шаги 2–3, затем dev-сервер на `localhost:5173`, который перезагружает страницу при сохранении |
| `npm run docs:build` | перед коммитом, в CI | все четыре шага; любая ошибка останавливает сборку |
| `npm run docs:preview` | после сборки | раздаёт `website/.vitepress/dist` на `localhost:4173` ровно так, как он будет опубликован |

`docs:dev` не перезапускает `collect` при сохранении: после правки исходного документа запусти
`npm run docs:collect` (или перезапусти `docs:dev`). В GitHub Actions базовый путь становится `/<repository>/` для
GitHub Pages; `DOCS_BASE` его переопределяет. Пакет попадает на сайт, когда его добавляют в `packages` в
`site.config.mjs`; `collection` появится после переработки.

## Известные проблемы

Это проблемы в коде, а не в инструментах. Они перечислены, чтобы никто не «чинил» инструменты, пряча их.

- `collection()` возвращает `undefined` для boolean, `null`, bigint и других необработанных типов.
