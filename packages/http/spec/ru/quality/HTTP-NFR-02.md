# HTTP-NFR-02. Плагины в подпутях пакета

[English version](../../en/quality/HTTP-NFR-02.md)

`MUST` · `сделано`

Всё, что нужно не каждому приложению, — плагин в подпути того же пакета (`/xml`, `/csv`, `/sse`, `/ndjson`, `/progress`,
`/dedupe`, `/html`, `/form`, `/binary`, `/all`); сборщик оставляет только то, что импортировано. UMD-файл содержит всё
([ADR 0012](../../../adr/ru/0012-plugins.md)).

Проверяют:

- [Size: Http.all](../../../tests/Size/Http/Http.all.size.test.ts)
- [Feature: Http.core](../../../tests/Feature/Http/)
- [Unit: Kit](../../../tests/Unit/Root/Kit/)
