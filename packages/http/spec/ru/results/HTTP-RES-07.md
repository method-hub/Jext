# HTTP-RES-07. `unwrap()` бросает по запросу

[English version](../../en/results/HTTP-RES-07.md)

`SHOULD` · `сделано`

`.unwrap()` запроса даёт только данные и отклоняется с той `HttpError`, что была бы в результате. Запрос уходит один раз,
как при `await`; `await` самого запроса по-прежнему никогда не отклоняется (HTTP-RES-01).

Проверяют:

- [Unit: FluentRequest.unwrap.data](../../../tests/Unit/Request/FluentRequest/FluentRequest.unwrap.data.test.ts)
- [Unit: FluentRequest.unwrap.error](../../../tests/Unit/Request/FluentRequest/FluentRequest.unwrap.error.test.ts)
- [Unit: FluentRequest.unwrap.once](../../../tests/Unit/Request/FluentRequest/FluentRequest.unwrap.once.test.ts)
- [Feature: Http.unwrap](../../../tests/Feature/Http/Http.unwrap.test.ts)
- [Feature: Http.unwrap.error](../../../tests/Feature/Http/Http.unwrap.error.test.ts)
