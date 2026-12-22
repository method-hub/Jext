# HTTP-REQ-11. Заголовок можно убрать

[English version](../../en/requests/HTTP-REQ-11.md)

`SHOULD` · `сделано`

Заголовок со значением `undefined` в `.headers()`, в опции `headers` запроса, потока (`http.sse()`, `http.ndjson()`) или `extend()` не отправляется, даже если
клиент задаёт его для каждого запроса (`.headers({ Authorization: undefined })`); `extend()` убирает его из заголовков
родительского клиента.

Проверяют:

- [Unit: HeaderFields.apply.remove](../../../tests/Unit/Request/HeaderFields/HeaderFields.apply.remove.test.ts)
- [Unit: HeaderFields.record.object](../../../tests/Unit/Request/HeaderFields/HeaderFields.record.object.test.ts)
- [Unit: FluentRequest.headers.remove](../../../tests/Unit/Request/FluentRequest/FluentRequest.headers.remove.test.ts)
- [Unit: StreamInit.headers.remove](../../../tests/Unit/Request/StreamInit/StreamInit.headers.remove.test.ts)
- [Unit: Reconnection.headers.remove](../../../tests/Unit/Delivery/Reconnection/Reconnection.headers.remove.test.ts)
- [Feature: Http.headers.remove](../../../tests/Feature/Http/Http.headers.remove.test.ts)
- [Feature: Http.headers.remove.options](../../../tests/Feature/Http/Http.headers.remove.options.test.ts)
- [Feature: Http.extend.headers.remove](../../../tests/Feature/Http/Http.extend.headers.remove.test.ts)
- [Feature: Http.sse.headers.remove](../../../tests/Feature/Http/Http.sse.headers.remove.test.ts)
- [Feature: Http.ndjson.stream.headers.remove](../../../tests/Feature/Http/Http.ndjson.stream.headers.remove.test.ts)
