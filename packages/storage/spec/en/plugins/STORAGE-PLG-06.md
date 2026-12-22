# STORAGE-PLG-06. Rich types: `codec`

[Русская версия](../../ru/plugins/STORAGE-PLG-06.md)

`SHOULD` · `planned`

The `codec` plugin stores `Date`, `Map`, `Set`, `BigInt`, `undefined` inside objects and `NaN` without loss, without `eval`.
