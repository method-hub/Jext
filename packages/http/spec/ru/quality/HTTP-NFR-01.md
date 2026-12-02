# HTTP-NFR-01. Самое маленькое ядро

[English version](../../en/quality/HTTP-NFR-01.md)

`MUST` · `в плане`

Ядро (`@metapraxis/jext-http` без плагинов), минифицированное и сжатое gzip для браузера, меньше ofetch, ky и axios, и
каждое сравнение проверяет Size-тест. Замер 2026-12-02 сборкой Vite: jext 27,8 КБ (6,8 КБ без `fast-xml-parser`), axios
21,1 КБ, ky 10,5 КБ, ofetch 4,0 КБ.
