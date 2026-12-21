# HTTP-FMT-10. Сырой ответ

[English version](../../en/formats/HTTP-FMT-10.md)

`SHOULD` · `сделано`

`.as('response')` в ядре даёт ответ 2xx как `data` с непрочитанным телом, с типом `Response`; тело ошибки
по-прежнему декодируется в `error.data`.

Проверяют:

- [Unit: Kit.pick.response](../../../tests/Unit/Root/Kit/Kit.pick.response.test.ts)
- [Unit: Http.as.types.response](../../../tests/Unit/Http/Http.as.types.response.test.ts)
- [Feature: Http.as.response](../../../tests/Feature/Http/Http.as.response.test.ts)
- [Feature: Http.as.response.error](../../../tests/Feature/Http/Http.as.response.error.test.ts)
