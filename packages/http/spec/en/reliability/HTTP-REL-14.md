# HTTP-REL-14. Retries are a plugin

[Русская версия](../../ru/reliability/HTTP-REL-14.md)

`SHOULD` · `done`

`.retry()` and the `retry` option come from the plugin `@metapraxis/jext-http/retry`. Without it the core sends a
request once, and a `retry` passed from JavaScript fails the request unsent with an error that names the plugin
([ADR 0024](../../../adr/en/0024-retry-plugin.md)).

Proved by:

- [Unit: Kit.retry.missing](../../../tests/Unit/Root/Kit/Kit.retry.missing.test.ts),
  [Kit.retry.plugin](../../../tests/Unit/Root/Kit/Kit.retry.plugin.test.ts)
- [Unit: Retrying](../../../tests/Unit/Delivery/Retrying/)
- [Feature: Http.retry.missing](../../../tests/Feature/Http/Http.retry.missing.test.ts),
  [Http.retry](../../../tests/Feature/Http/Http.retry.test.ts)
- lesson [60.retry.server-error](../../../examples/60.retry.server-error/en.md)
