# COL-PLG-01. `collection.extend({ use })`

[Русская версия](../../ru/plugins/COL-PLG-01.md)

`MUST` · `done`

`collection.extend({ use: [plugin] })` returns a new function that wraps the values of the plugins and every core
type as `collection` does; `collection` and an already extended function do not change. The plugins are asked in the
order of installation, the first whose `test` accepts the value wraps it, and `wrap` of the others is not called. A
plugin whose `name` is installed is skipped. The extended function has `extend`, which adds plugins after the
installed ones. Changing the `use` array afterwards changes nothing. A plugin wrapper takes part in a failed chain like
a core wrapper. TypeScript types the result of each plugin and of each core type.

Proved by:

- [Feature tests](../../../tests/Feature/Plugins)
- [extend](../../../tests/Unit/Abstracts/extend)
- [Failure.adopt](../../../tests/Unit/Abstracts/Failure/adopt)
