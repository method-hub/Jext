# HTTP-REL-06. Dedupe is a plugin

[Русская версия](../../ru/reliability/HTTP-REL-06.md)

`SHOULD` · `done`

`dedupe` comes from the plugin `@metapraxis/jext-http/dedupe`.

Proved by:

- [Unit: Kit.share.missing](../../../tests/Unit/Root/Kit/Kit.share.missing.test.ts)
- [Unit: Inflight.share](../../../tests/Unit/Delivery/Inflight/)
- [Feature: Http.core.dedupe](../../../tests/Feature/Http/Http.core.dedupe.test.ts)
- lesson [63.dedupe.parallel](../../../examples/63.dedupe.parallel/en.md)
