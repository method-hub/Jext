# HTTP-CLI-09. Хуки — плагин

[English version](../../en/client/HTTP-CLI-09.md)

`SHOULD` · `сделано`

Опцию `hooks` даёт плагин `@metapraxis/jext-http/hooks`. Клиенту без хуков плагин не нужен, и он пропускает шаги
хуков; `hooks`, переданные из JavaScript без плагина, завершают запрос без отправки с ошибкой, которая называет плагин
([ADR 0025](../../../adr/ru/0025-hooks-plugin.md)).

Проверяют:

- [Unit: Kit.hook.missing](../../../tests/Unit/Root/Kit/Kit.hook.missing.test.ts),
  [Kit.hook.plugin](../../../tests/Unit/Root/Kit/Kit.hook.plugin.test.ts)
- [Unit: HookRunner.run](../../../tests/Unit/Delivery/HookRunner/)
- [Feature: Http.hooks.missing](../../../tests/Feature/Http/Http.hooks.missing.test.ts),
  [Http.hooks.refresh](../../../tests/Feature/Http/Http.hooks.refresh.test.ts)
- урок [52.client.hooks.refresh-token](../../../examples/52.client.hooks.refresh-token/ru.md)
