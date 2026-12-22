# STORAGE-VAL-02. Запись не бросает исключений

[English version](../../en/values/STORAGE-VAL-02.md)

`MUST` · `в плане`

`set()` возвращает `{ error }`: `null` при успехе, `QuotaExceededError`, когда область отказала, `EncodeError`, когда бросил кодек.
