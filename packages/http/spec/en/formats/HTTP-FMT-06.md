# HTTP-FMT-06. XML is a plugin

[Русская версия](../../ru/formats/HTTP-FMT-06.md)

`MUST` · `planned`

XML is decoded into a plain object only by the plugin `@metapraxis/jext-http/xml`, with `fast-xml-parser` as its
optional peer dependency. Without the plugin an XML response is a `Document` from the built-in `DOMParser`, and the core
has no runtime dependency.

Proved by:

- lesson [31.format.xml](../../../examples/31.format.xml/en.md)
