# HTTP-REQ-06. Query parameters

[Русская версия](../../ru/requests/HTTP-REQ-06.md)

`MUST` · `done`

`query()` encodes values, leaves out `null` and `undefined`, repeats the key for an array and keeps the parameters and
the `#fragment` already in the URL.

Proved by:

- [Unit: QueryString](../../../tests/Unit/Request/QueryString/)
- lesson [02.get.query](../../../examples/02.get.query/en.md)
