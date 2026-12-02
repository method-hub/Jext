# HTTP-REQ-09. Опции fetch

[English version](../../en/requests/HTTP-REQ-09.md)

`MUST` · `сделано`

Любое поле `RequestInit`, кроме метода, тела, заголовков, сигнала и keepalive (`credentials`, `cache`, `mode`,
`redirect`, `referrerPolicy`, `priority`, `integrity`, `dispatcher` на Node), доходит до `fetch`: из `.init()` или
опции `init` запроса, поверх `init` клиента по полям; `extend()` так же сливает `init` клиентов. Метод, тело,
заголовки, сигнал и keepalive запроса побеждают всегда.

Проверяют:

- [Unit: FluentRequest.init](../../../tests/Unit/Request/FluentRequest/FluentRequest.init.test.ts)
- [Unit: FluentRequest.init.options](../../../tests/Unit/Request/FluentRequest/FluentRequest.init.options.test.ts)
- [Unit: FluentRequest.init.own](../../../tests/Unit/Request/FluentRequest/FluentRequest.init.own.test.ts)
- [Unit: FluentRequest.init.immutable](../../../tests/Unit/Request/FluentRequest/FluentRequest.init.immutable.test.ts)
- [Feature: Http.init](../../../tests/Feature/Http/Http.init.test.ts)
- [Feature: Http.init.extend](../../../tests/Feature/Http/Http.init.extend.test.ts)
