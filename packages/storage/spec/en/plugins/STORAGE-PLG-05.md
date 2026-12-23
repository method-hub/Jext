# STORAGE-PLG-05. Migrations: `version`

[Русская версия](../../ru/plugins/STORAGE-PLG-05.md)

`MUST` · `planned`

The `version` plugin stores the version of a value and runs `migrate(value, fromVersion)` when it differs; without `migrate` an older value reads as the default.
