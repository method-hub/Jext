# HTTP-CLI-07. Свой `fetch`

[English version](../../en/client/HTTP-CLI-07.md)

`SHOULD` · `сделано`

`http.extend({ fetch })` отправляет каждый запрос клиента и каждое соединение его потоков через данную функцию,
вызывая её как обычную функцию, и запрос со слушателем скачивания плагина progress тоже; только слушатель загрузки на
сервер идёт через `XMLHttpRequest`.

Проверяют:

- [Unit: Kit.transport.fetch](../../../tests/Unit/Root/Kit/Kit.transport.fetch.test.ts)
- [Unit: Kit.transport.fetch.unbound](../../../tests/Unit/Root/Kit/Kit.transport.fetch.unbound.test.ts)
- [Feature: Http.fetch](../../../tests/Feature/Http/Http.fetch.test.ts)
- [Unit: FetchTransport.send.client-fetch](../../../tests/Unit/Transport/FetchTransport/FetchTransport.send.client-fetch.test.ts)
- [Feature: Http.fetch.progress](../../../tests/Feature/Http/Http.fetch.progress.test.ts)
- [Feature: Http.fetch.sse](../../../tests/Feature/Http/Http.fetch.sse.test.ts)
