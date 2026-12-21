# HTTP-REL-05. Склейка одинаковых запросов

[English version](../../en/reliability/HTTP-REL-05.md)

`MUST` · `сделано`

С `dedupe` одинаковые GET и HEAD в полёте, в том числе с одинаковыми `timeout` и `retry`, делят один сетевой запрос; каждый вызывающий получает свою копию ответа, а
общий запрос отменяется, только когда ждать перестали все. Это не кэш.

Проверяют:

- [Unit: Http.get.dedupe](../../../tests/Unit/Http/Http.get.dedupe.test.ts)
- [Unit: Http.get.dedupe.aborted](../../../tests/Unit/Http/Http.get.dedupe.aborted.test.ts)
- [Unit: Inflight](../../../tests/Unit/Delivery/Inflight/)
- [Feature: Http.dedupe.timeout](../../../tests/Feature/Http/Http.dedupe.timeout.test.ts)
- урок [63.dedupe.parallel](../../../examples/63.dedupe.parallel/ru.md)
