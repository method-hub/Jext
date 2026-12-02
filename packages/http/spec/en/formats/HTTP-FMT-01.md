# HTTP-FMT-01. The format comes from the response

[Русская версия](../../ru/formats/HTTP-FMT-01.md)

`MUST` · `done`

The format comes from the response, without the caller naming it: decoders are asked in a fixed order and the first that
accepts the response decodes it (the table and the order: [docs/en/formats.md](../../../docs/en/formats.md#the-order-of-the-chain)).

Proved by:

- [Feature: Bootstrap](../../../tests/Feature/Bootstrap/)
- [Unit: Parsers](../../../tests/Unit/Parsers/)
