# HTTP-NFR-01. The smallest core

[Русская версия](../../ru/quality/HTTP-NFR-01.md)

`MUST` · `planned`

The core (`@metapraxis/jext-http` without plugins), minified and gzipped for the browser, is smaller than ofetch, ky and
axios, each checked by a Size test ([ADR 0016](../../../../../.github/docs/adr/en/0016-size-tests.md)).

Today [`tests/Size/Http/Http.core.size.test.ts`](../../../tests/Size/Http/Http.core.size.test.ts) checks ky and
axios; the check against ofetch comes with the plugins ([HTTP-NFR-02](HTTP-NFR-02.md)), and the requirement stays
`planned` until then. Measured on 2026-12-02 with esbuild (min + gzip 9): the core 6.7 KB (27.6 KB with
`fast-xml-parser`), axios 21.7 KB, ky 10.7 KB, ofetch 3.9 KB.
