# STORAGE-PLG-01. Plugins in subpath exports

[Русская версия](../../ru/plugins/STORAGE-PLG-01.md)

`MUST` · `planned`

Each plugin is imported from `@metapraxis/jext-storage/<name>` and installed with `store.extend(plugin)`; the options it adds are typed on `key()`.
