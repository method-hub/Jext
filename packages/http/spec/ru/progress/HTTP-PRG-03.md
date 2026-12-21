# HTTP-PRG-03. Что получает слушатель

[English version](../../en/progress/HTTP-PRG-03.md)

`MUST` · `сделано`

Слушатель получает `{ loaded, total?, percent? }`; без известного размера он всё равно вызывается, только с `loaded`;
`percent` — целое число от 0 до 100, и отправка известного размера заканчивается на 100.

Проверяют:

- [Integration: Http.get.download-progress.unknown](../../../tests/Integration/Http/Http.get.download-progress.unknown.test.ts)
- [Unit: Meter](../../../tests/Unit/Transport/Meter/)
