# HTTP-STR-07. NDJSON stream

[Русская версия](../../ru/streams/HTTP-STR-07.md)

`MUST` · `done`

An NDJSON response is read line by line while it arrives: `http.ndjson<T>(url, options?)` from the plugin
`@metapraxis/jext-http/ndjson` returns a lazy `AsyncIterable<T>` read with `for await`, one parsed value per line.
Its chain is that of `sse()` without `reconnect()` and `json()`: `method`, `headers`, `query`, `body`, `signal`.
An error status, a line that is not JSON and a dropped connection throw an `HttpError` from the loop; `break` and
the signal close the connection without an error ([ADR 0014](../../../adr/en/0014-ndjson-stream.md)).

Proved by:

- [Feature: Http.ndjson.stream](../../../tests/Feature/Http/) (`Http.ndjson.stream.*`, `Http.core.ndjson`)
- [Unit: NdjsonParser.values](../../../tests/Unit/Parsers/NdjsonParser/)
- [Unit: NdjsonStream](../../../tests/Unit/Request/NdjsonStream/)
- [Unit: Feed](../../../tests/Unit/Delivery/Feed/)
- [Unit: Http.ndjson.types](../../../tests/Unit/Http/Http.ndjson.types.test.ts)
- lesson [83.ndjson.stream](../../../examples/83.ndjson.stream/en.md)
