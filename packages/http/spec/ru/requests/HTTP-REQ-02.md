# HTTP-REQ-02. Запрос ленивый

[English version](../../en/requests/HTTP-REQ-02.md)

`MUST` · `сделано`

Запрос ленивый: ничего не отправляется, пока его не ждут через `await`, и отправляется он только один раз; повторный
`await` даёт тот же результат.

Проверяют:

- [Unit: FluentRequest.then.lazy](../../../tests/Unit/Request/FluentRequest/FluentRequest.then.lazy.test.ts)
- [Unit: FluentRequest.reuse](../../../tests/Unit/Request/FluentRequest/FluentRequest.reuse.test.ts)
