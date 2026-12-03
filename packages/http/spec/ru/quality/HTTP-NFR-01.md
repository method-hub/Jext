# HTTP-NFR-01. Бюджет размера

[English version](../../en/quality/HTTP-NFR-01.md)

`MUST` · `сделано`

Пакет, минифицированный и сжатый gzip для браузера (esbuild, gzip уровня 9), укладывается в свои бюджеты, и каждый
проверяет Size-тест ([ADR 0016](../../../../../.github/docs/adr/ru/0016-size-tests.md),
[ADR 0018](../../../../../.github/docs/adr/ru/0018-size-budgets.md)):

| Что | Бюджет |
| --- | --- |
| Ядро (`@metapraxis/jext-http` без плагинов) | 4096 байт |
| Сколько один плагин добавляет к ядру | 2048 байт ([ADR 0026](../../../adr/ru/0026-plugin-budget.md)) |
| Ядро со всеми плагинами, без `fast-xml-parser` | 10240 байт |

Поднять бюджет это решение с ADR пакета; возможность, которая не помещается, уходит в плагин. Конкуренты измеряются
и выводятся рядом с пакетом, но тесты из-за них не падают.

Замер 2026-12-03 на собранном пакете (`vite build`, приватные имена сокращены, [ADR 0013](../../../adr/ru/0013-private-names.md)):
ядро 3598 байт (3,51 КБ), самый большой плагин `sse` 1,53 КБ, ядро со всеми плагинами 10,69 КБ: больше бюджета
с [ADR 0028](../../../adr/ru/0028-request-dx.md) и [ADR 0029](../../../adr/ru/0029-request-groups.md), бюджет решается в отдельном pull request. Конкуренты тем же
способом: redaxios 0.5.1 937 байт, up-fetch 2.6.3 1680, wretch 3.0.9 1779, ofetch 2.0.0-alpha.3 2386, xior 0.8.5 3255,
ofetch 1.5.1 4042, @better-fetch/fetch 1.3.3 4539, ky 2.2.0 10947, axios 1.22.0 22574.

Проверяют:

- [Size: Http.core](../../../tests/Size/Http/Http.core.size.test.ts)
- [Size: Http.all](../../../tests/Size/Http/Http.all.size.test.ts)
- [Feature: Dist.plugins](../../../tests/Feature/Dist/Dist.plugins.test.ts): собранный пакет со всеми плагинами работает
