# HTTP-CLI-01. `extend()` возвращает новый клиент

[English version](../../en/client/HTTP-CLI-01.md)

`MUST` · `сделано`

`extend(options)` возвращает новый клиент и не меняет тот, на котором его вызвали; глобальных настроек по умолчанию нет.

Проверяют:

- [Unit: Http.extend.immutable](../../../tests/Unit/Http/Http.extend.immutable.test.ts)
- урок [53.client.extend.nested](../../../examples/53.client.extend.nested/ru.md)
