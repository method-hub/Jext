# 0021. http: плагин same-origin держит запросы на origin `baseUrl`

[English version](../en/0021-same-origin-plugin.md)

- Статус: принято
- Дата: 2026-12-03
- Ответственный: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Агент: Claude (Claude Code)

## Контекст

Абсолютный URL обходит `baseUrl`, но всё равно получает заголовки, `init` и хуки клиента, как в ky и axios (ревью
Codex, R01). Когда URL приходит извне, токен клиента может попасть на чужой сервер: axios исправил это в 1.8.2
(CVE-2025-27152) опцией `allowAbsoluteUrls`, по умолчанию `true`. Dan решил дать опцию сейчас, выключенную по
умолчанию, которая отклоняет абсолютный URL на чужой origin, но разрешает на свой. В ядре опция стоит около 120 байт
min + gzip из запаса в 196 байт до ofetch, а этот запас нужен следующим исправлениям ядра.

## Решение

- Плагин `same-origin` (`@metapraxis/jext-http/same-origin`, экспорт `sameOrigin`, возможность `'sameOrigin'`)
  добавляет опцию `sameOrigin?: Installed<'sameOrigin', F, boolean>` в `ClientOptions`.
- Новая часть `Extension`, `guard(base, url)`, и `Kit.guard()`, чтобы до неё добраться: `Http.prepare()` вызывает её,
  когда включён `sameOrigin`, с URL после `baseUrl` (или с URL объекта `Request`), до хуков. Без плагина
  `Kit.missing('sameOrigin')` даёт ошибку до отправки.
- Класс `SameOrigin` сравнивает origin через `new URL()`: относительный URL проходит всегда; абсолютный проходит только
  на origin `baseUrl`, вычисленный от страницы, когда база относительная; вне браузера без абсолютной базы любой
  абсолютный URL отклоняется. Отклонённый URL даёт `HttpError` со статусом `0`.

## Последствия

- Ядро растёт на 55 байт (3846 → 3901, ofetch 4042) за часть и её вызов, плагин весит 0,18 КБ.
- `all` включает плагин; опцию всё равно нужно включить.
- У `Extension` шесть частей. Агрегатору jext нужен `@metapraxis/jext/same-origin` в его собственном pull request.

## Рассмотренные альтернативы

- Опция в ядре: около 120 байт за возможность, которая по умолчанию выключена.
- Готовый хук `beforeRequest`: он не знает `baseUrl`, а URL мог бы поменять более поздний хук.
- `allowAbsoluteUrls: false`, как у axios: он отклоняет и абсолютные URL на свой origin.
