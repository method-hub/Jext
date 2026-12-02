# HTTP-REQ-07. Заголовки, signal и keepalive

[English version](../../en/requests/HTTP-REQ-07.md)

`MUST` · `сделано`

`headers()` добавляет заголовки, повторно заданный заголовок заменяет прежний; `signal()` и `keepalive()` передаются в
`fetch`.

Проверяют:

- [Unit: FluentRequest.headers.merge](../../../tests/Unit/Request/FluentRequest/FluentRequest.headers.merge.test.ts)
- [Unit: FluentRequest.signal](../../../tests/Unit/Request/FluentRequest/FluentRequest.signal.test.ts)
- урок [03.get.headers](../../../examples/03.get.headers/ru.md)
