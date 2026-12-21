# HTTP-CLI-09. Hooks are a plugin

[Русская версия](../../ru/client/HTTP-CLI-09.md)

`SHOULD` · `done`

The `hooks` option comes from the plugin `@metapraxis/jext-http/hooks`. A client without hooks needs no plugin and
skips the hook steps; `hooks` passed from JavaScript without the plugin fail the request unsent with an error that
names the plugin ([ADR 0025](../../../adr/en/0025-hooks-plugin.md)).

Proved by:

- [Unit: Kit.hook.missing](../../../tests/Unit/Root/Kit/Kit.hook.missing.test.ts),
  [Kit.hook.plugin](../../../tests/Unit/Root/Kit/Kit.hook.plugin.test.ts)
- [Unit: HookRunner.run](../../../tests/Unit/Delivery/HookRunner/)
- [Feature: Http.hooks.missing](../../../tests/Feature/Http/Http.hooks.missing.test.ts),
  [Http.hooks.refresh](../../../tests/Feature/Http/Http.hooks.refresh.test.ts)
- lesson [52.client.hooks.refresh-token](../../../examples/52.client.hooks.refresh-token/en.md)
