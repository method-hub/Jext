# HTTP-FMT-11. A charset other than UTF-8 is a plugin

[Русская версия](../../ru/formats/HTTP-FMT-11.md)

`SHOULD` · `done`

The core reads every text body as UTF-8. With the charset plugin a body whose `Content-Type` names another charset
(`windows-1251`, `koi8-r`, `shift_jis`, `iso-8859-1`…) is decoded in that charset for every format of the chain and of
`.as()` and for the body of an error; a response without a body, an attachment, `.as('blob')` and `.as('arrayBuffer')`
keep their bytes; a charset unknown to `TextDecoder` gives an `HttpError` with the `RangeError` as `cause`
([ADR 0033](../../../adr/en/0033-charset-plugin.md)).

Proved by:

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
