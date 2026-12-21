# HTTP-RES-04. An undecodable 2xx body is an error

[Русская версия](../../ru/results/HTTP-RES-04.md)

`MUST` · `done`

A 2xx body that cannot be read or decoded gives an `HttpError` with the status of the response and the error in `cause`.

Proved by:

- [Unit: Http.send.decode-error](../../../tests/Unit/Http/Http.send.decode-error.test.ts)
- [Integration: Http.send.invalid-json](../../../tests/Integration/Http/Http.send.invalid-json.test.ts)
- [Unit: XmlParser.wrap.malformed](../../../tests/Unit/Parsers/XmlParser/XmlParser.wrap.malformed.test.ts),
  [Feature: Http.xml.malformed](../../../tests/Feature/Http/Http.xml.malformed.test.ts)
- lesson [24.error.invalid-json](../../../examples/24.error.invalid-json/en.md)
