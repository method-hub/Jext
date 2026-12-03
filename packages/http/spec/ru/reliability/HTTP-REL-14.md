# HTTP-REL-14. Повторы — плагин

[English version](../../en/reliability/HTTP-REL-14.md)

`SHOULD` · `сделано`

`.retry()` и опцию `retry` даёт плагин `@metapraxis/jext-http/retry`. Без него ядро отправляет запрос один раз, а
`retry`, переданный из JavaScript, завершает запрос без отправки с ошибкой, которая называет плагин
([ADR 0024](../../../adr/ru/0024-retry-plugin.md)).

Проверяют:

- [Unit: Kit.retry.missing](../../../tests/Unit/Root/Kit/Kit.retry.missing.test.ts),
  [Kit.retry.plugin](../../../tests/Unit/Root/Kit/Kit.retry.plugin.test.ts)
- [Unit: Retrying](../../../tests/Unit/Delivery/Retrying/)
- [Feature: Http.retry.missing](../../../tests/Feature/Http/Http.retry.missing.test.ts),
  [Http.retry](../../../tests/Feature/Http/Http.retry.test.ts)
- урок [60.retry.server-error](../../../examples/60.retry.server-error/ru.md)
