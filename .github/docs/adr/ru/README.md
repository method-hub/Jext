# Архитектурные решения (ADR)

[English version](../en/README.md)

Почему Jext устроен именно так: решения, которые касаются всего репозитория. Решения, которые касаются одного
пакета, лежат в `packages/<pkg>/adr/`. Каждая запись есть на английском, он главный, и на русском. Что получает ADR и
как его писать: [0001](0001-record-architecture-decisions.md) и [0012](0012-bilingual-adr-owner-and-agent.md),
шаблон [0000-template.md](0000-template.md).

| № | Решение | Статус |
| --- | --- | --- |
| [0001](0001-record-architecture-decisions.md) | Записывать архитектурные решения | принято, язык и раскладка заменены [0012](0012-bilingual-adr-owner-and-agent.md) |
| [0002](0002-agents-md-single-source.md) | AGENTS.md — единственный источник инструкций для агентов | принято |
| [0003](0003-npm-workspaces-monorepo.md) | Монорепозиторий на npm workspaces | принято, имена пакетов заменены [0008](0008-versioning-and-releases.md) |
| [0004](0004-no-runtime-dependencies.md) | Без зависимостей во время выполнения | принято |
| [0005](0005-test-taxonomy.md) | Виды тестов и где они лежат | принято, раннеры заменены [0009](0009-browser-tests-vitest.md) и [0010](0010-all-tests-vitest.md), feature-тесты заменены [0014](0014-feature-tests-without-mocks.md) |
| [0006](0006-jsdoc-required.md) | JSDoc на каждом члене, проверяется ESLint | принято |
| [0007](0007-docs-site.md) | Сайт документации собирается VitePress и TypeDoc | принято |
| [0008](0008-versioning-and-releases.md) | Имена пакетов, версии и релизы через Changesets | принято, ветка релизов заменена [0011](0011-develop-and-main-branches.md) |
| [0009](0009-browser-tests-vitest.md) | Браузерные тесты на Vitest Browser Mode с Playwright | принято, «остальные виды остаются на Jest» заменено [0010](0010-all-tests-vitest.md) |
| [0010](0010-all-tests-vitest.md) | Все тесты на Vitest, в Node, если файл не просит jsdom | принято |
| [0011](0011-develop-and-main-branches.md) | Две ветки: develop для работы, main для релизов | заменено [0020](0020-main-and-release-branches.md) |
| [0012](0012-bilingual-adr-owner-and-agent.md) | ADR на английском и русском, с человеком и агентом, стоящими за решением | принято |
| [0013](0013-specifications.md) | У каждого пакета есть спецификация: пронумерованные требования со статусом и доказательством | принято |
| [0014](0014-feature-tests-without-mocks.md) | Feature-тесты прогоняют целый срез без моков | принято |
| [0015](0015-work-scopes.md) | У каждой задачи есть рабочая зона, и CI её проверяет | принято |
| [0016](0016-size-tests.md) | Size-тесты сравнивают каждый пакет с конкурентами и блокируют CI | принято, дополнено 0018 |
| [0017](0017-release-from-main.md) | PR релиза открывается из main | заменено [0020](0020-main-and-release-branches.md) |
| [0018](0018-size-budgets.md) | Пакет может задать бюджет размера вместо конкурентов | принято |
| [0019](0019-scenario-tests.md) | Сценарные тесты: настоящие сбои, запуск только на пути в main | принято, ветка переименована в release по [0020](0020-main-and-release-branches.md) |
| [0020](0020-main-and-release-branches.md) | Работа идёт в main, релизы выходят из release | принято |

Решения пакетов: [collection](../../../../packages/collection/adr/ru/README.md), [http](../../../../packages/http/adr/ru/README.md).
