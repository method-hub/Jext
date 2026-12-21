# Скилы для агентов

[English version](../en/SKILLS.md)

Для Jext есть скилы для ИИ-агентов: короткие инструкции, которые агент подгружает, когда пишет код с библиотекой
Jext. С ними Claude Code, Cursor, Codex, Gemini CLI и другие агенты используют актуальный API, подключают нужный
плагин и обрабатывают `{ data, error }`, а не угадывают по другому HTTP-клиенту. Скилы не входят в npm-пакеты: их
ставят один раз в проект или в агента. Сами скилы написаны на английском.

## Скилы

| Скил | Что описывает |
| --- | --- |
| `jext-http` | Обзор: ядро и плагины, какой скил открыть |
| `jext-http-core` | Запросы, `{ data, error }`, заголовки, query, тело, таймаут, отмена, `extend`, `.as()` |
| `jext-http-migrate` | Переход с axios, ky, ofetch или fetch |
| `jext-http-retry`, `jext-http-dedupe`, `jext-http-cache`, `jext-http-queue`, `jext-http-paginate`, `jext-http-auth`, `jext-http-hooks`, `jext-http-same-origin`, `jext-http-sse`, `jext-http-ndjson`, `jext-http-progress`, `jext-http-xml`, `jext-http-csv`, `jext-http-html`, `jext-http-form`, `jext-http-binary`, `jext-http-charset`, `jext-http-schema`, `jext-http-mock`, `jext-http-decoder` | По скилу на каждый плагин: имя повторяет путь импорта, `jext-http-retry` описывает `@metapraxis/jext-http/retry` |

Исходники лежат в [`skills/`](../../../skills/README.md) репозитория: `skills/http/<имя>/SKILL.md`.

## Установка через skills.sh

[skills.sh](https://skills.sh) ставит скилы из репозитория GitHub в папку вашего агента. Запустите в корне проекта:

```sh
npx skills add method-hub/jext                                # выбрать скилы и агентов в диалоге
npx skills add method-hub/jext --skill '*'                    # все скилы Jext
npx skills add method-hub/jext --skill 'jext-http*'           # все скилы jext-http
npx skills add method-hub/jext --skill jext-http jext-http-core  # только обзор и ядро
npx skills add method-hub/jext --skill jext-http-retry        # один плагин
npx skills add method-hub/jext --skill 'jext-http*' -a cursor # для одного агента: claude-code, cursor, codex…
npx skills add method-hub/jext --list                         # список скилов без установки
```

Обновить установленные скилы: `npx skills update`.

## Установка в Claude Code

Репозиторий также маркетплейс плагинов Claude Code (`.claude-plugin/marketplace.json`) с двумя плагинами: `jext`
(все скилы) и `jext-http` (скилы HTTP-клиента).

```text
/plugin marketplace add method-hub/jext
/plugin install jext-http@jext
/plugin install jext@jext
```

Обновить: `/plugin marketplace update jext`.

## Установка вручную

Скопируйте нужные папки из `skills/http/` в папку скилов вашего агента, например в `.claude/skills/` для Claude Code.
Каждая папка самодостаточна.

## Для контрибьюторов

Скилы пишутся на английском. Изменение публичного API плагина или новый плагин обновляет или добавляет его скил в том
же пул-реквесте; имя папки совпадает с `name` в её `SKILL.md`.
