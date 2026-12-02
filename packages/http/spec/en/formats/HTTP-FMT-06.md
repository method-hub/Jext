# HTTP-FMT-06. XML is a plugin

[Русская версия](../../ru/formats/HTTP-FMT-06.md)

`MUST` · `done`

XML is decoded into a plain object only by the plugin `@metapraxis/jext-http/xml`, with `fast-xml-parser` as its
optional peer dependency. Without the plugin an XML response is a string, and the core has no runtime dependency
([ADR 0012](../../../adr/en/0012-plugins.md)).

Proved by:

- [Feature: Http.xml](../../../tests/Feature/Http/Http.xml.test.ts)
- [Integration: Http.send.xml](../../../tests/Integration/Http/Http.send.xml.test.ts)
- [Feature: Http.core.text](../../../tests/Feature/Http/Http.core.text.test.ts)
- lesson [31.format.xml](../../../examples/31.format.xml/en.md)
