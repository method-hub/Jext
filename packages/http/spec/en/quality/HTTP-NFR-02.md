# HTTP-NFR-02. Plugins in subpath exports

[Русская версия](../../ru/quality/HTTP-NFR-02.md)

`MUST` · `done`

Everything that not every app needs is a plugin in a subpath export of the same package (`/xml`, `/csv`, `/sse`,
`/ndjson`, `/progress`, `/dedupe`, `/html`, `/form`, `/binary`, `/all`); a bundler keeps only what is imported. The UMD
file contains everything ([ADR 0012](../../../adr/en/0012-plugins.md)).

Proved by:

- [Size: Http.all](../../../tests/Size/Http/Http.all.size.test.ts)
- [Feature: Http.core](../../../tests/Feature/Http/)
- [Unit: Kit](../../../tests/Unit/Root/Kit/)
