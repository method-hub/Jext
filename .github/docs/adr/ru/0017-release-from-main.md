# 0017. PR релиза открывается из main

[English version](../en/0017-release-from-main.md)

- Статус: Заменено [0020](0020-main-and-release-branches.md)
- Дата: 2026-12-03
- Ответственный: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Агент: Claude (Claude Code)

## Контекст

По [0011](0011-develop-and-main-branches.md) `release.yml` на каждый пуш в `develop` превращал ожидающие changesets в
pull request «chore(main): release packages» в `develop`. Пока ничего не выпущено, этот pull request висел открытым и
менялся после каждого слитого изменения, а его заголовок со scope commitlint `main` читался так, будто выпускается
`main`. Владелец хочет, чтобы релиз начинался только при слиянии `develop` в `main`.

## Решение

- `release.yml` запускается только на пуш в `main` (и вручную). Одна job, `release`, с
  [changesets/action](https://github.com/changesets/action): ожидающие changesets открывают или обновляют pull request
  «chore(main): release packages» в `main` (ветка `changeset-release/main`); без них она публикует версии, которых ещё
  нет в npm, как раньше.
- Этот pull request открывается с `GITHUB_TOKEN`, который не запускает workflow, поэтому job вручную запускает
  `main.yml` и `docs.yml` на его ветке (`workflow_dispatch`), и обязательные проверки `ci` и `docs` появляются на нём.
  Для этого у `main.yml` появляется триггер `workflow_dispatch`.
- После релиза в `main` есть версии и CHANGELOG, которых нет в `develop`. Job открывает pull request `main` → `develop`
  («chore(main): bring the release into develop»), когда в `main` изменились файлы с последнего общего коммита с
  `develop`; слияние `develop` в `main` ничего такого не меняет и его не открывает.
- Остальное из 0011 остаётся: работа идёт в `develop`, `develop` → `main` сливается merge-коммитом.

## Последствия

- В `develop` ничего про релиз не происходит; pull request в `develop` из 0011 закрыт.
- Релиз — это три слияния: `develop` → `main`, pull request релиза в `main`, затем `main` → `develop` (squash, как
  любое слияние в `develop`). Его содержимое уже проверено в `main`, поэтому его проверки — это проверки последнего
  коммита `main`.
- `main` принимает и pull request релиза, а не только `develop` → `main`.
- Защиты «ожидающие changesets в `main` останавливают публикацию» больше нет: в `main` они теперь открывают pull
  request релиза.

## Рассмотренные альтернативы

- Оставить pull request в `develop` и переименовать его: шум остаётся; владелец отклонил.
- Поднимать версии в `develop` руками перед `develop` → `main`: шаг, который забывают; отклонено.
- Поднимать версии и публиковать одним пушем в `main` без pull request: версии и CHANGELOG никто не смотрит; отклонено.
