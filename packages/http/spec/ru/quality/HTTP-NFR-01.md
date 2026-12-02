# HTTP-NFR-01. Самое маленькое ядро

[English version](../../en/quality/HTTP-NFR-01.md)

`MUST` · `сделано`

Ядро (`@metapraxis/jext-http` без плагинов), минифицированное и сжатое gzip для браузера, меньше ofetch, ky и axios, и
каждое сравнение проверяет Size-тест ([ADR 0016](../../../../../.github/docs/adr/ru/0016-size-tests.md)).

Замер 2026-12-02 через esbuild (min + gzip 9): ядро 3,93 КБ, ofetch 3,95 КБ, ky 10,69 КБ, axios 21,71 КБ; ядро со
всеми плагинами 7,23 КБ без `fast-xml-parser`. Запас перед ofetch небольшой: следующий шаг — сжатие приватных имён и
удаление повторов внутри модулей.

Проверяют:

- [Size: Http.core](../../../tests/Size/Http/Http.core.size.test.ts)
- [Size: Http.all](../../../tests/Size/Http/Http.all.size.test.ts)
