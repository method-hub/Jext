# HTTP-NFR-01. The smallest core

[Русская версия](../../ru/quality/HTTP-NFR-01.md)

`MUST` · `planned`

The core (`@metapraxis/jext-http` without plugins), minified and gzipped for the browser, is smaller than ofetch, ky and
axios, each checked by a Size test. Measured on 2026-12-02 with a Vite build: jext 27.8 KB (6.8 KB without
`fast-xml-parser`), axios 21.1 KB, ky 10.5 KB, ofetch 4.0 KB.
