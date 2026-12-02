# HTTP-REL-04. Отмена

[English version](../../en/reliability/HTTP-REL-04.md)

`MUST` · `сделано`

Сигнал вызывающего отменяет запрос, его повторы и паузы между ними, и запрос завершается со статусом `0`.

Проверяют:

- [Unit: Http.send.aborted](../../../tests/Unit/Http/Http.send.aborted.test.ts)
- [Integration: Http.get.aborted](../../../tests/Integration/Http/Http.get.aborted.test.ts)
- урок [62.abort.signal](../../../examples/62.abort.signal/ru.md)
