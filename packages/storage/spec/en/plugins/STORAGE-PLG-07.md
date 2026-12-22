# STORAGE-PLG-07. Room on a full area: `evict`

[Русская версия](../../ru/plugins/STORAGE-PLG-07.md)

`SHOULD` · `planned`

The `evict` plugin, after `QuotaExceededError`, removes the expired keys of the namespace, then the ones closest to expiry, and retries the write once.
