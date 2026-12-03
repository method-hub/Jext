# HTTP-NFR-01. The smallest core

[Русская версия](../../ru/quality/HTTP-NFR-01.md)

`MUST` · `done`

The core (`@metapraxis/jext-http` without plugins), minified and gzipped for the browser, is smaller than ofetch, ky and
axios, each checked by a Size test ([ADR 0016](../../../../../.github/docs/adr/en/0016-size-tests.md)).

Measured on 2026-12-03 on the built package (`vite build`, private names shortened, [ADR 0013](../../../adr/en/0013-private-names.md)),
bundled with esbuild (min + gzip 9): the core 3.73 KB (3815 bytes), ofetch 3.95 KB (4042 bytes), ky 10.69 KB, axios 22.04 KB; the core with
every plugin 8.23 KB without `fast-xml-parser`.

Proved by:

- [Size: Http.core](../../../tests/Size/Http/Http.core.size.test.ts)
- [Size: Http.all](../../../tests/Size/Http/Http.all.size.test.ts)
- [Feature: Dist.plugins](../../../tests/Feature/Dist/Dist.plugins.test.ts): the built package with every plugin works
