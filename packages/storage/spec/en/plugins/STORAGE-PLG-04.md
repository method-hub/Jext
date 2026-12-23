# STORAGE-PLG-04. Validation: `schema`

[Русская версия](../../ru/plugins/STORAGE-PLG-04.md)

`MUST` · `planned`

The `schema` plugin validates every read value with a Standard Schema validator; a rejected value, or a validator that returns a Promise, gives the default and `ValidationError`.
