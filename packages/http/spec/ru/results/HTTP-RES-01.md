# HTTP-RES-01. Запрос никогда не отклоняется

[English version](../../en/results/HTTP-RES-01.md)

`MUST` · `сделано`

Каждый запрос и `send()` завершаются значением `{ data, error }` и никогда не отклоняются.

Проверяют:

- [Unit: Http.send.result](../../../tests/Unit/Http/Http.send.result.test.ts)
- [Unit: Http.get.result](../../../tests/Unit/Http/Http.get.result.test.ts)
