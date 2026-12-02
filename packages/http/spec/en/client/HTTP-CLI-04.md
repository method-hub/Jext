# HTTP-CLI-04. Extending an extended client

[Русская версия](../../ru/client/HTTP-CLI-04.md)

`MUST` · `done`

Extending an extended client keeps its settings; `baseUrl`, `timeout`, `retry` and `dedupe` given again replace the
earlier values.

Proved by:

- [Unit: Http.extend.nested](../../../tests/Unit/Http/Http.extend.nested.test.ts)
- [Unit: Http.extend.replace](../../../tests/Unit/Http/Http.extend.replace.test.ts)
