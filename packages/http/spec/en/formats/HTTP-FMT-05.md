# HTTP-FMT-05. `.as()` chooses the format

[Русская версия](../../ru/formats/HTTP-FMT-05.md)

`MUST` · `done`

`.as(format)` chooses the decoder of a 2xx response by name, and the type of `data` follows the format; the body of an
error response is still decoded by Content-Type, or by `errorAs` ([HTTP-FMT-12](HTTP-FMT-12.md)).

Proved by:

- [Feature: Http.as.csv](../../../tests/Feature/Http/Http.as.csv.test.ts)
- [Unit: Http.send.format](../../../tests/Unit/Http/Http.send.format.test.ts)
- [Unit: Http.send.format.error-body](../../../tests/Unit/Http/Http.send.format.error-body.test.ts)
- lesson [35.format.as](../../../examples/35.format.as/en.md)
