# HTTP-FMT-08. Форматы приложения

[English version](../../en/formats/HTTP-FMT-08.md)

`SHOULD` · `сделано`

Приложение добавляет свой формат через `decoder({ name, accepts, read })` из `@metapraxis/jext-http/decoder`. Формат
выбирается по ответу как встроенный, по имени через `.as(name)` и проверяется `.schema()`; `.as(name)` компилируется
только на клиенте с плагином и даёт тип плагина. Два таких плагина никогда не заменяют друг друга, а ошибка в коде
плагина становится `HttpError` с именем плагина.

Проверяют:

- [Unit: CustomParser](../../../tests/Unit/Parsers/CustomParser)
- [Feature: Http.decoder.content-type](../../../tests/Feature/Http/Http.decoder.content-type.test.ts)
- [Feature: Http.decoder.as](../../../tests/Feature/Http/Http.decoder.as.test.ts)
- [Feature: Http.decoder.schema](../../../tests/Feature/Http/Http.decoder.schema.test.ts)
- [Feature: Http.decoder.error](../../../tests/Feature/Http/Http.decoder.error.test.ts)
- [Feature: Http.decoder.two](../../../tests/Feature/Http/Http.decoder.two.test.ts)
- [Feature: Http.decoder.rank](../../../tests/Feature/Http/Http.decoder.rank.test.ts)
- [Feature: Http.decoder.without](../../../tests/Feature/Http/Http.decoder.without.test.ts)
- [Unit: Http.decoder.types](../../../tests/Unit/Http/Http.decoder.types.test.ts)
- урок [36.format.custom](../../../examples/36.format.custom/ru.md)
