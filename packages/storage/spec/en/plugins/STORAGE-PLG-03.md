# STORAGE-PLG-03. Expiry: `ttl`

[Русская версия](../../ru/plugins/STORAGE-PLG-03.md)

`MUST` · `planned`

The `ttl` plugin gives a key a lifetime in milliseconds; an expired value reads as the default and is removed on that read; `purgeExpired()` removes every expired key of the namespace.
