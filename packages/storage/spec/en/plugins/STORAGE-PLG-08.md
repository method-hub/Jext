# STORAGE-PLG-08. Updates under a lock: `lock`

[Русская версия](../../ru/plugins/STORAGE-PLG-08.md)

`SHOULD` · `planned`

The `lock` plugin adds an async `update(fn)` that reads, changes and writes a key under a Web Lock, so two tabs never lose each other's update.
