# HTTP-FMT-11. Кодировка не UTF-8 — это плагин

[English version](../../en/formats/HTTP-FMT-11.md)

`SHOULD` · `сделано`

Ядро читает любое текстовое тело как UTF-8. С плагином charset тело, чей `Content-Type` называет другую кодировку
(`windows-1251`, `koi8-r`, `shift_jis`, `iso-8859-1`…), декодируется в этой кодировке для каждого формата цепочки и
`.as()` и для тела ошибки; ответ без тела, вложение, `.as('blob')` и `.as('arrayBuffer')` сохраняют свои байты;
кодировка, которой не знает `TextDecoder`, даёт `HttpError` с `RangeError` в `cause`
([ADR 0033](../../../adr/ru/0033-charset-plugin.md)).

Проверяют:

- [Unit: Kit](../../../tests/Unit/Root/Kit/): `Kit.decode.recode`, `Kit.decode.recode.none`, `Kit.pick.recode`, `Kit.pick.recode.response`
- [Feature: Http.charset.text](../../../tests/Feature/Http/Http.charset.text.test.ts)
- [Feature: Http.charset.json](../../../tests/Feature/Http/Http.charset.json.test.ts)
- [Feature: Http.charset.xml](../../../tests/Feature/Http/Http.charset.xml.test.ts)
- [Feature: Http.charset.as.text](../../../tests/Feature/Http/Http.charset.as.text.test.ts)
- [Feature: Http.charset.error](../../../tests/Feature/Http/Http.charset.error.test.ts)
- [Feature: Http.charset.without](../../../tests/Feature/Http/Http.charset.without.test.ts)
- [Feature: Http.charset.as.array-buffer](../../../tests/Feature/Http/Http.charset.as.array-buffer.test.ts)
- [Feature: Http.charset.attachment](../../../tests/Feature/Http/Http.charset.attachment.test.ts)
- [Feature: Http.charset.unknown](../../../tests/Feature/Http/Http.charset.unknown.test.ts)
- [Feature: Http.charset.utf8](../../../tests/Feature/Http/Http.charset.utf8.test.ts)
