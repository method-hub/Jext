# 0008. Имена пакетов, версии и релизы через Changesets

[English version](../en/0008-versioning-and-releases.md)

- Статус: принято
- Дата: 2026-10-24
- Ответственный: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Агент: не записан

## Контекст

Ещё ничего не опубликовано. [0003](0003-npm-workspaces-monorepo.md) назвал пакеты `@jext/<name>`, но scope `@jext`
в npm не наш; владелец зарегистрировал `@metapraxis`. `npm run release` вызывал `standard-version`, который не
установлен и знает только одну версию на репозиторий, а здесь у каждого пакета своя версия, и `packages/jext`
зависит от остальных по точной версии. Сборки пакетов тоже не годились для публикации (http не собирался, у
collection был пустой вход для типов, у агрегатора не было сборки). Публикация с ноутбука не оставляет записи о том,
из какого коммита собран архив.

## Решение

Пакеты публикуются в scope `@metapraxis`: `@metapraxis/jext-<name>` для каждого пакета и `@metapraxis/jext` для
агрегатора в `packages/jext`; корень — приватный `jext-monorepo`. Это заменяет имена из
[0003](0003-npm-workspaces-monorepo.md). Каждый пакет собирается Vite в `dist/` (`index.mjs`, `index.cjs`,
`index.umd.js`, `types/`) и публикует только `dist`, `README.md`, `CHANGELOG.md` и корневой `LICENSE`.

Версии следуют SemVer для каждого пакета отдельно и ведутся через Changesets (`@changesets/cli`, devDependency с
точной версией). Изменение, которое заметят пользователи, идёт вместе с файлом в `.changeset/` (`npm run changeset`),
где названы пакеты и вид повышения версии. `.github/workflows/release.yml` превращает накопленные changesets в
релизный pull request, который повышает версии, обновляет внутренние зависимости и пишет CHANGELOG; его слияние
публикует из CI каждый пакет, версии которого ещё нет в npm, с provenance npm, git-тегом и релизом на GitHub.
Публикация идёт только в `method-hub/Jext`, только из CI и никогда с ноутбука. По шагам: `.github/docs/ru/RELEASING.md`.

## Последствия

Релиз — это проверенный pull request, а версия попадает в npm, только когда она меняется в `package.json`, так что
push в `main` никогда не публикует случайно. Запись в CHANGELOG пишется один раз, в changeset, а не под
`Unreleased`. Репозиторию нужны секрет `NPM_TOKEN`, разрешение Actions создавать pull request и Pages в режиме
"GitHub Actions". Релизный pull request, открытый с `GITHUB_TOKEN`, сам по себе не запускает CI. `npm run
release:version` также обновляет `package-lock.json`, потому что changesets этого не делает.

## Рассмотренные альтернативы

- standard-version / release-please на весь репозиторий: одна версия для всех пакетов или ручная настройка каждого.
- semantic-release: версии из сообщений коммитов; один коммит часто затрагивает несколько пакетов с разными
  повышениями.
- Lerna: целый инструмент для монорепозитория поверх npm workspaces, которые уже связывают пакеты.
- Публикация вручную через `npm publish`: нет ревью, нет provenance, легко забыть агрегатор.
