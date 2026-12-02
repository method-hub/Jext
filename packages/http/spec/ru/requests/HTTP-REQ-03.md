# HTTP-REQ-03. Запрос неизменяемый

[English version](../../en/requests/HTTP-REQ-03.md)

`MUST` · `сделано`

Запрос неизменяемый: каждый метод цепочки возвращает новый запрос, так что подготовленный запрос можно переиспользовать
и передавать.

Проверяют:

- [Unit: FluentRequest.immutable](../../../tests/Unit/Request/FluentRequest/FluentRequest.immutable.test.ts)
