# HTTP-PRG-03. What the listener gets

[Русская версия](../../ru/progress/HTTP-PRG-03.md)

`MUST` · `done`

The listener gets `{ loaded, total?, percent? }`; without a known size it is still called with `loaded` only; `percent`
is a whole number from 0 to 100, and an upload of known size ends at 100.

Proved by:

- [Integration: Http.get.download-progress.unknown](../../../tests/Integration/Http/Http.get.download-progress.unknown.test.ts)
- [Unit: Meter](../../../tests/Unit/Transport/Meter/)
