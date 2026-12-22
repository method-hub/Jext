# STORAGE-PLG-05. Миграции: `version`

[English version](../../en/plugins/STORAGE-PLG-05.md)

`MUST` · `в плане`

Плагин `version` хранит версию значения и вызывает `migrate(value, fromVersion)`, когда она отличается; без `migrate` старое значение читается как значение по умолчанию.
