# STORAGE-PLG-02. One stored format for the plugins

[Русская версия](../../ru/plugins/STORAGE-PLG-02.md)

`MUST` · `planned`

Plugins that keep metadata with a value (expiry, version) share one envelope format, so installing one more plugin never breaks the values the others wrote; a read runs decode, migrate, validate, then the expiry check.
