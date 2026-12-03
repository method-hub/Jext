# HTTP-NFR-01. Самое маленькое ядро

[English version](../../en/quality/HTTP-NFR-01.md)

`MUST` · `сделано`

Ядро (`@metapraxis/jext-http` без плагинов), минифицированное и сжатое gzip для браузера, меньше ofetch, ky и axios, и
каждое сравнение проверяет Size-тест ([ADR 0016](../../../../../.github/docs/adr/ru/0016-size-tests.md)).

Замер 2026-12-03 на собранном пакете (`vite build`, приватные имена сокращены, [ADR 0013](../../../adr/ru/0013-private-names.md)),
через esbuild (min + gzip 9): ядро 3,87 КБ (3960 байт), ofetch 3,95 КБ (4042 байта), ky 10,69 КБ, axios 22,04 КБ; ядро со всеми плагинами
8,84 КБ без `fast-xml-parser`.

Проверяют:

- [Size: Http.core](../../../tests/Size/Http/Http.core.size.test.ts)
- [Size: Http.all](../../../tests/Size/Http/Http.all.size.test.ts)
- [Feature: Dist.plugins](../../../tests/Feature/Dist/Dist.plugins.test.ts): собранный пакет со всеми плагинами работает
