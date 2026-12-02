# HTTP-STR-07. NDJSON stream

[Русская версия](../../ru/streams/HTTP-STR-07.md)

`MUST` · `planned`

An NDJSON response is read line by line while it arrives: `ndjson<T>(url, options?)` returns a lazy `AsyncIterable<T>`
read with `for await`, with the same chain as `sse()`, from the plugin `@metapraxis/jext-http/ndjson`.
