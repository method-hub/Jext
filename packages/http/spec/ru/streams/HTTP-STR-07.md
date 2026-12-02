# HTTP-STR-07. Поток NDJSON

[English version](../../en/streams/HTTP-STR-07.md)

`MUST` · `в плане`

NDJSON-ответ читается построчно, пока приходит: `ndjson<T>(url, options?)` возвращает ленивый `AsyncIterable<T>`,
который читают через `for await`, с той же цепочкой, что и у `sse()`, из плагина `@metapraxis/jext-http/ndjson`.
