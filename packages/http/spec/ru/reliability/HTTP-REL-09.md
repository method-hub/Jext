# HTTP-REL-09. Запросы с разными credentials не делят ответ

[English version](../../en/reliability/HTTP-REL-09.md)

`MUST` · `сделано`

Ключ, по которому работают dedupe и кэш, содержит метод, URL, заголовки и настройки `fetch`, от которых зависит ответ:
`credentials`, `mode`, `cache` и `redirect`. Запрос с cookie и запрос без них, или два запроса, которые различаются одной
из этих настроек, никогда не получают один общий или сохранённый ответ.

Проверяют:

- [Unit: Inflight.key.settings](../../../tests/Unit/Delivery/Inflight/Inflight.key.settings.test.ts)
- [Feature: Http.dedupe.credentials](../../../tests/Feature/Http/Http.dedupe.credentials.test.ts),
  [Http.cache.credentials](../../../tests/Feature/Http/Http.cache.credentials.test.ts)
