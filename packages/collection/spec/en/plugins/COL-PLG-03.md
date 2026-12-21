# COL-PLG-03. A small core

[Русская версия](../../ru/plugins/COL-PLG-03.md)

`MUST` · `done`

The core, every wrapper and method without the plugins, bundled for the browser, minified and gzipped, is smaller than
lodash, es-toolkit, remeda and ramda imported whole. An app that does not import a plugin does not bundle its code.

Proved by:

- [Size tests](../../../tests/Size/Collection)
