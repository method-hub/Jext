# HTTP-FMT-05. `.as()` выбирает формат

[English version](../../en/formats/HTTP-FMT-05.md)

`MUST` · `сделано`

`.as(format)` выбирает декодер ответа 2xx по имени, и тип `data` следует за форматом; тело ответа с ошибкой по-прежнему
декодируется по Content-Type или по `errorAs` ([HTTP-FMT-12](HTTP-FMT-12.md)).

Проверяют:

- [Feature: Http.as.csv](../../../tests/Feature/Http/Http.as.csv.test.ts)
- [Unit: Http.send.format](../../../tests/Unit/Http/Http.send.format.test.ts)
- [Unit: Http.send.format.error-body](../../../tests/Unit/Http/Http.send.format.error-body.test.ts)
- урок [35.format.as](../../../examples/35.format.as/ru.md)
