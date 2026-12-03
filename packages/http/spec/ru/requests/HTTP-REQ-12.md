# HTTP-REQ-12. Поля fetch, которые объявляет приложение

[English version](../../en/requests/HTTP-REQ-12.md)

`SHOULD` · `сделано`

Приложение добавляет поля `fetch` своей среды или фреймворка (`dispatcher`, `next`), дополняя `ExtraRequestInit`;
после этого `.init()` и `init` клиента принимают их и передают в `fetch` как есть.

Проверяют:

- [Unit: Http.init.types.extra](../../../tests/Unit/Http/Http.init.types.extra.test.ts)
- [Unit: FluentRequest.init](../../../tests/Unit/Request/FluentRequest/FluentRequest.init.test.ts)
