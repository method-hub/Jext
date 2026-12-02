# HTTP-REQ-04. Методы цепочки и опции строят один запрос

[English version](../../en/requests/HTTP-REQ-04.md)

`MUST` · `сделано`

У каждого метода цепочки есть опция с тем же именем, и обе формы строят один и тот же запрос.

Проверяют:

- [Unit: Http.get.options](../../../tests/Unit/Http/Http.get.options.test.ts)
- [Unit: Http.post.options](../../../tests/Unit/Http/Http.post.options.test.ts)
- [Unit: FluentRequest.options](../../../tests/Unit/Request/FluentRequest/FluentRequest.options.test.ts)
