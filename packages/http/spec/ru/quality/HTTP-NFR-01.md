# HTTP-NFR-01. Самое маленькое ядро

[English version](../../en/quality/HTTP-NFR-01.md)

`MUST` · `в плане`

Ядро (`@metapraxis/jext-http` без плагинов), минифицированное и сжатое gzip для браузера, меньше ofetch, ky и axios, и
каждое сравнение проверяет Size-тест ([ADR 0016](../../../../../.github/docs/adr/ru/0016-size-tests.md)).

Сейчас [`tests/Size/Http/Http.core.size.test.ts`](../../../tests/Size/Http/Http.core.size.test.ts) проверяет ky и
axios; проверка против ofetch придёт вместе с плагинами ([HTTP-NFR-02](HTTP-NFR-02.md)), и до тех пор требование
остаётся `в плане`. Замер 2026-12-02 через esbuild (min + gzip 9): ядро 6,7 КБ (27,6 КБ с `fast-xml-parser`), axios
21,7 КБ, ky 10,7 КБ, ofetch 3,9 КБ.
