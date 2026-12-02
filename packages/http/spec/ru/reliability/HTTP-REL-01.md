# HTTP-REL-01. Таймаут на попытку

[English version](../../en/reliability/HTTP-REL-01.md)

`MUST` · `сделано`

`.timeout(ms)` ограничивает каждую попытку; таймаут даёт `HttpError` со статусом `0` и сообщением `The request timed out
after N ms`; `0` выключает таймаут клиента. Истёкший сигнал вызывающего кода (`AbortSignal.timeout()`)
даёт сообщение `The request timed out`, без числа из таймаута попытки.

Проверяют:

- [Unit: Http.send.timeout](../../../tests/Unit/Http/Http.send.timeout.test.ts)
- [Unit: Http.extend.timeout.off](../../../tests/Unit/Http/Http.extend.timeout.off.test.ts)
- [Integration: Http.get.timeout](../../../tests/Integration/Http/Http.get.timeout.test.ts)
- [Feature: Http.timeout.signal](../../../tests/Feature/Http/Http.timeout.signal.test.ts)
- [Feature: Http.timeout.signal.first](../../../tests/Feature/Http/Http.timeout.signal.first.test.ts)
- урок [23.error.timeout](../../../examples/23.error.timeout/ru.md)
