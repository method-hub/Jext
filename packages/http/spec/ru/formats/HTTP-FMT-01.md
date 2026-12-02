# HTTP-FMT-01. Формат определяется по ответу

[English version](../../en/formats/HTTP-FMT-01.md)

`MUST` · `сделано`

Формат определяется по ответу, без участия вызывающего: декодеры опрашиваются в постоянном порядке, и ответ декодирует
первый, кто его принял (таблица и порядок: [docs/ru/formats.md](../../../docs/ru/formats.md#порядок-цепочки)).

Проверяют:

- [Feature: Bootstrap](../../../tests/Feature/Bootstrap/)
- [Unit: Parsers](../../../tests/Unit/Parsers/)
