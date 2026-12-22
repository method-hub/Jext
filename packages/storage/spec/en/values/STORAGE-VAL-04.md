# STORAGE-VAL-04. Errors are recognised by name

[Русская версия](../../ru/values/STORAGE-VAL-04.md)

`MUST` · `planned`

A quota error is recognised by its `name` in every browser and in Node.js (the `DOMException` subclass of 2025 and the older names), never by a numeric code.
