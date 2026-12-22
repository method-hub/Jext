# STORAGE-VAL-02. A write never throws

[Русская версия](../../ru/values/STORAGE-VAL-02.md)

`MUST` · `planned`

`set()` returns `{ error }`: `null` on success, `QuotaExceededError` when the area refused, `EncodeError` when the codec threw.
