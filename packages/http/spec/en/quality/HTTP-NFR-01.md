# HTTP-NFR-01. The smallest core

[Русская версия](../../ru/quality/HTTP-NFR-01.md)

`MUST` · `done`

The core (`@metapraxis/jext-http` without plugins), minified and gzipped for the browser, is smaller than ofetch, ky and
axios, each checked by a Size test ([ADR 0016](../../../../../.github/docs/adr/en/0016-size-tests.md)).

Measured on 2026-12-02 with esbuild (min + gzip 9): the core 3.93 KB, ofetch 3.95 KB, ky 10.69 KB, axios 21.71 KB; the
core with every plugin 7.23 KB without `fast-xml-parser`. The margin over ofetch is small: the next step is
mangling private names and removing repeats inside modules.

Proved by:

- [Size: Http.core](../../../tests/Size/Http/Http.core.size.test.ts)
- [Size: Http.all](../../../tests/Size/Http/Http.all.size.test.ts)
