# Релизы Jext

[English version](../en/RELEASING.md)

Как изменение попадает из pull request в npm и на сайт документации. Решение, на котором это стоит:
[ADR 0008](../adr/ru/0008-versioning-and-releases.md).

## Что публикуется

| Папка                 | Пакет npm                     | Что в архиве                                                  |
| --------------------- | ----------------------------- | ------------------------------------------------------------- |
| `packages/http`       | `@metapraxis/jext-http`       | `dist/` (`index.mjs`, `index.cjs`, `index.umd.js`, `types/`), README, CHANGELOG, LICENSE |
| `packages/collection` | `@metapraxis/jext-collection` | то же самое                                                   |
| `packages/jext`       | `@metapraxis/jext`            | то же самое; зависит от двух пакетов выше, но не встраивает их |

Корень (`jext-monorepo`) и `website/` (`jext-website`) приватные и никогда не публикуются. Каждый пакет собирается
сам через `vite build` (`npm run packages:build` собирает все три, агрегатор последним, потому что его типы берутся
из двух других). `prepack` копирует корневой `LICENSE` в пакет; копия игнорируется git.

## Ветки

Работа идёт в `develop`, релизы выходят из `main` ([ADR 0011](../adr/ru/0011-develop-and-main-branches.md),
[ADR 0017](../adr/ru/0017-release-from-main.md)). `develop`
это ветка по умолчанию: все pull request направляются в неё. В `main` попадают только pull request `develop` → `main` и
релизный pull request, поэтому `main`, npm и сайт всегда показывают одну и ту же выпущенную версию. В `develop` ничего про релиз не происходит.

```mermaid
flowchart LR
    T[feat/http-…<br/>short-lived branch] -->|PR, squash| D[develop]
    D -->|PR develop → main,<br/>merge commit| M[main]
    M -->|release.yml| RP[PR chore main: release packages<br/>into main]
    RP -->|merge commit| M
    M -->|release.yml| P[npm publish + tags<br/>+ GitHub releases]
    M -->|release.yml| B[PR main → develop<br/>the new versions]
    B -->|squash| D
    M -->|docs.yml| S[site on Pages]
```

## Три workflow

```mermaid
flowchart LR
    PR[pull request<br/>to develop or main] --> CI[main.yml<br/>lint, typecheck, tests,<br/>size, browser, build]
    PR --> DB[docs.yml<br/>docs:build]
    PR --> SC[scope.yml<br/>scope:check]
    D[push to develop] --> CI
    D --> DB
    M[push to main] --> CI
    M --> DD[docs.yml<br/>docs:build + deploy to Pages]
    M --> V{release.yml<br/>files in .changeset/?}
    V -- yes --> RP[opens or updates the pull request<br/>chore main: release packages<br/>into main, starts CI on it]
    V -- no --> P[changeset publish:<br/>versions not on npm yet<br/>+ git tag + GitHub release]
    P --> B[opens the pull request main → develop<br/>when main changed files]
```

- `.github/workflows/main.yml`: каждый pull request и push в `develop` и `main` и ручной запуск (`release.yml`
  запускает его на релизном pull request). ESLint, Prettier, проверка типов
  (`npm run typecheck`), unit-, integration-, feature- и браузерные тесты (Vitest) и `npm run pack:dry`, который
  собирает три пакета и показывает файлы, которые опубликовал бы npm.
- `.github/workflows/scope.yml`: каждый pull request и снова, когда меняются его заголовок или описание.
  Проверяет, что изменённые файлы принадлежат зоне из заголовка в `scopes.yaml` (`npm run scope:check`,
  [ADR 0015](../adr/ru/0015-work-scopes.md)).
- `.github/workflows/docs.yml`: собирает сайт (`npm run docs:build` падает на мёртвой ссылке или
  недокументированном экспорте) на каждый pull request и push в `develop` и `main`; только в `main` ещё и выкладывает
  его на GitHub Pages по адресу `/<репозиторий>/`.
- `.github/workflows/release.yml`: только в `method-hub/Jext`, только на push в `main`. Его единственная задача,
  `release`, использует [changesets/action](https://github.com/changesets/action): открывает релизный pull request
  или публикует, затем открывает pull request `main` → `develop`, как описано ниже.

### Задачи CI

Изменение запускает только нужные ему проверки. Первая задача, `changes`, запускает `.github/scripts/changes.sh`:
она сравнивает pull request с его базой (push — с предыдущим коммитом) и раскладывает изменённые файлы по областям.

| Изменённые файлы | Что запускается |
| --- | --- |
| `packages/http/**` | все проверки; тесты collection пропускаются |
| `packages/collection/**` | все проверки; тесты http пропускаются |
| `packages/jext/**` | все проверки; тесты http и collection пропускаются, корневые тесты (пакеты вместе) идут |
| общие файлы: `package*.json`, `tsconfig.json`, конфиги Vitest и ESLint, `tests/**`, `.github/workflows/**`, `.github/scripts/**` | всё |
| только документация: `*.md`, `.github/docs/**`, `website/**`, `adr/`, тексты уроков | проверки `main.yml` не идут; только сборка сайта в `docs.yml` |

Неизвестная база (новая ветка, принудительный push) считается как «изменилось всё». http и collection не
импортируют друг друга, поэтому изменение одного не может сломать тесты другого; jext реэкспортирует оба пакета и
своих тестов не имеет.

Дальше проверки идут параллельно, у каждой свой `npm ci` из кеша npm, поэтому ошибка в одной не прячет остальные:

| Задача | Что запускает | Node |
| --- | --- | --- |
| `lint` | `npm run lint`, `npm run prettier` | 24 |
| `typecheck` | `npm run typecheck` | 24 |
| `tests (node 24)`, `tests (node 26)` | `npm run tests:guardian` (unit, integration, feature) без пропущенных пакетов | 24 и 26 |
| `size` | `npm run tests:size`: каждый пакет против конкурентов, min + gzip ([ADR 0016](../adr/ru/0016-size-tests.md)), без пропущенных пакетов | 24 |
| `browser` | `npm run tests:browser` в Chromium, Firefox и WebKit, в образе `mcr.microsoft.com/playwright` той версии, что в `package-lock.json` | 24 |
| `build` | `npm run pack:dry`: сборка пакетов и файлы, которые опубликовал бы npm | 24 |

Последняя задача, `ci`, ждёт все остальные и падает, если упала хоть одна; ненужная проверка пропускается и
считается пройденной. Правила веток `develop` и `main` требуют только две проверки: `ci` из `main.yml` и `docs` из
`docs.yml` (он собирает сайт, когда изменились документация, уроки или исходники, из JSDoc которых строится
справочник, и всегда на `main`). Поэтому новая или переименованная задача правил не меняет.

Для разработки нужен Node 24 или новее: 24 — самая старая поддерживаемая LTS-линия, 26 — самая новая. Сами пакеты
работают в браузерах и от версии Node не зависят.

## Релиз по шагам

1. **В pull request в `develop`** на каждое изменение, которое заметят пользователи, запустите `npm run changeset`.
   Он спросит, какие пакеты изменились и как (patch, minor, major), и запишет короткий markdown-файл в `.changeset/`;
   его текст станет строкой CHANGELOG. Закоммитьте его вместе с изменением. Внутренним изменениям (тесты,
   документация, инструменты) changeset не нужен.
2. **Смёржите pull request в `develop`.** Про релиз там ничего не происходит: changeset ждут в `develop`, и до
   релиза в нём копятся все смёрженные изменения.
3. **Откройте pull request `develop` → `main` и смёржите его merge-коммитом**, не squash, чтобы у веток осталась
   одна история.
4. **`release.yml` открывает релизный pull request в `main`.** Он видит ожидающие changeset и открывает
   «chore(main): release packages» в `main` (или обновляет его), ветка `changeset-release/main`. Он запускает
   `npm run release:version`: changesets поднимает версии, поднимает зависимости `@metapraxis/jext` на поднятые
   пакеты, пишет разделы CHANGELOG, удаляет использованные файлы changeset, а npm обновляет `package-lock.json`.
   Pull request открывается с `GITHUB_TOKEN`, который не запускает workflow, поэтому задача вручную запускает
   `main.yml` и `docs.yml` на его ветке: обязательные проверки появляются на нём.
5. **Смёржите релизный pull request в `main`** merge-коммитом.
6. **`release.yml` публикует из `main`.** Он запускает `npm run release`: `packages:build`, затем
   `changeset publish`, который публикует каждый пакет, чьей версии ещё нет в npm, с
   [provenance](https://docs.npmjs.com/generating-provenance-statements), создаёт git-тег
   (`@metapraxis/jext-http@0.1.0`) и GitHub release с разделом CHANGELOG. `docs.yml` выкладывает сайт.
7. **Смёржите pull request `main` → `develop`**, который открывает тот же запуск («chore(main): bring the release
   into develop»): он приносит в `develop` новые версии и CHANGELOG, чтобы следующий `develop` → `main` не дал
   конфликта. Он открывается, только если в `main` изменились файлы с последнего общего коммита с `develop`; слияние
   `develop` в `main` таких не меняет.

Push в `main` без смены версии ничего не публикует: `changeset publish` пропускает версии, которые уже есть в npm.
Срочный фикс идёт тем же путём, только быстрее.

`npm run release:status` показывает, какие пакеты поднимут ожидающие changeset.

## Перед первым релизом (один раз, владелец)

- npm: automation-токен (или granular, только на публикацию) аккаунта из организации `@metapraxis`, сохранённый как
  секрет репозитория `NPM_TOKEN` (Settings › Secrets and variables › Actions). Без него релизный pull request всё
  равно работает, а публикация пропускается с предупреждением.
- Settings › Actions › General › Workflow permissions: разрешить GitHub Actions создавать и одобрять pull requests.
- Settings › Pages › Source: GitHub Actions.
- Settings › General › Default branch: `develop`. Settings › Rules › Rulesets: защитить `develop` и `main` (только
  через pull request, без force push и удаления, обязательные проверки CI и Docs); в `develop` разрешить только
  squash-мердж, в `main` только merge-коммит.
- Релизный pull request открывается с `GITHUB_TOKEN`, поэтому GitHub сам не запускает на нём CI; `release.yml`
  запускает `main.yml` и `docs.yml` на его ветке. В нём меняются только версии и CHANGELOG.

## Проверка локально

| Команда                 | Что делает                                                                     |
| ----------------------- | ------------------------------------------------------------------------------ |
| `npm run packages:build`| Собирает три пакета в их `dist/`                                               |
| `npm run pack:dry`      | Собирает и показывает файлы каждого архива, ничего не записывает               |
| `npm run publish:dry`   | Собирает и запускает `npm publish --dry-run` для каждого пакета, ничего не публикует |
| `npm run release:status`| Показывает ожидающие changeset и какие версии они поднимут                     |

Никогда не запускайте `npm run release` или `npm publish` с ноутбука: релизы идут только через CI.

## CHANGELOG

У каждого пакета свой `CHANGELOG.md`. Changesets пишет каждую новую версию сразу под заголовком. Всё, что было до
первого публичного релиза, остаётся ниже под «Before the first public release», в разделах
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), в которых это писалось.
