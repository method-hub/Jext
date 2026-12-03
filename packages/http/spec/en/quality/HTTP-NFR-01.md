# HTTP-NFR-01. A size budget

[Русская версия](../../ru/quality/HTTP-NFR-01.md)

`MUST` · `done`

The package, minified and gzipped for the browser (esbuild, gzip level 9), stays within its budgets, each checked by a
Size test ([ADR 0016](../../../../../.github/docs/adr/en/0016-size-tests.md),
[ADR 0018](../../../../../.github/docs/adr/en/0018-size-budgets.md)):

| What | Budget |
| --- | --- |
| The core (`@metapraxis/jext-http` without plugins) | 4096 bytes |
| What one plugin adds to the core | 2048 bytes ([ADR 0026](../../../adr/en/0026-plugin-budget.md)) |
| The core with every plugin, without `fast-xml-parser` | 10240 bytes |

Raising a budget is a decision with an ADR of the package; a feature that does not fit goes into a plugin. The
competitors are measured and logged next to the package, but they do not fail the tests.

Measured on 2026-12-03 on the built package (`vite build`, private names shortened, [ADR 0013](../../../adr/en/0013-private-names.md)):
the core 3598 bytes (3.51 KB), the largest plugin `sse` 1.53 KB, the core with every plugin 10.69 KB: over its budget
since [ADR 0028](../../../adr/en/0028-request-dx.md) and [ADR 0029](../../../adr/en/0029-request-groups.md), the budget is decided in a pull request of its own. The competitors
measured the same way: redaxios 0.5.1 937 bytes, up-fetch 2.6.3 1680, wretch 3.0.9 1779, ofetch 2.0.0-alpha.3 2386,
xior 0.8.5 3255, ofetch 1.5.1 4042, @better-fetch/fetch 1.3.3 4539, ky 2.2.0 10947, axios 1.22.0 22574.

Proved by:

- [Size: Http.core](../../../tests/Size/Http/Http.core.size.test.ts)
- [Size: Http.all](../../../tests/Size/Http/Http.all.size.test.ts)
- [Feature: Dist.plugins](../../../tests/Feature/Dist/Dist.plugins.test.ts): the built package with every plugin works
