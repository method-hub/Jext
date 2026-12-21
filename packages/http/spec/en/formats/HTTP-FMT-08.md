# HTTP-FMT-08. Formats of the application

[Русская версия](../../ru/formats/HTTP-FMT-08.md)

`SHOULD` · `done`

An app adds its own format with `decoder({ name, accepts, read })` from `@metapraxis/jext-http/decoder`. The format
is chosen by the response like a built-in one, by name with `.as(name)`, and is checked by `.schema()`; `.as(name)`
compiles only on a client with the plugin and gives the type of the plugin. Two such plugins never replace each other,
and an error of the plugin's code becomes an `HttpError` that names the plugin.

Proved by:

- [Unit: CustomParser](../../../tests/Unit/Parsers/CustomParser)
- [Feature: Http.decoder.content-type](../../../tests/Feature/Http/Http.decoder.content-type.test.ts)
- [Feature: Http.decoder.as](../../../tests/Feature/Http/Http.decoder.as.test.ts)
- [Feature: Http.decoder.schema](../../../tests/Feature/Http/Http.decoder.schema.test.ts)
- [Feature: Http.decoder.error](../../../tests/Feature/Http/Http.decoder.error.test.ts)
- [Feature: Http.decoder.two](../../../tests/Feature/Http/Http.decoder.two.test.ts)
- [Feature: Http.decoder.rank](../../../tests/Feature/Http/Http.decoder.rank.test.ts)
- [Feature: Http.decoder.without](../../../tests/Feature/Http/Http.decoder.without.test.ts)
- [Unit: Http.decoder.types](../../../tests/Unit/Http/Http.decoder.types.test.ts)
- lesson [36.format.custom](../../../examples/36.format.custom/en.md)
