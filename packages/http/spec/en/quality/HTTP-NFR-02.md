# HTTP-NFR-02. Plugins in subpath exports

[Русская версия](../../ru/quality/HTTP-NFR-02.md)

`MUST` · `planned`

Everything that not every app needs is a plugin in a subpath export of the same package (`/xml`, `/csv`, `/sse`,
`/ndjson`, `/progress`, `/dedupe`); a bundler keeps only what is imported. The UMD file contains everything.
