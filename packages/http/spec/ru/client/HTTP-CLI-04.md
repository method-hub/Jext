# HTTP-CLI-04. Расширение расширенного клиента

[English version](../../en/client/HTTP-CLI-04.md)

`MUST` · `сделано`

Расширение расширенного клиента сохраняет его настройки; заданные повторно `baseUrl`, `timeout`, `retry` и `dedupe`
заменяют прежние значения.

Проверяют:

- [Unit: Http.extend.nested](../../../tests/Unit/Http/Http.extend.nested.test.ts)
- [Unit: Http.extend.replace](../../../tests/Unit/Http/Http.extend.replace.test.ts)
