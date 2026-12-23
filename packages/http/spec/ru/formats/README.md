# HTTP-FMT. Форматы ответа

[English version](../../en/formats/README.md)

Как тело ответа становится значением: по Content-Type или по формату, который назвал вызывающий.

| Номер | Требование | Уровень | Статус |
| --- | --- | --- | --- |
| [HTTP-FMT-01](HTTP-FMT-01.md) | Формат определяется по ответу | `MUST` | `сделано` |
| [HTTP-FMT-02](HTTP-FMT-02.md) | Что даёт каждый формат | `MUST` | `сделано` |
| [HTTP-FMT-03](HTTP-FMT-03.md) | Ответ без тела даёт `null` | `MUST` | `сделано` |
| [HTTP-FMT-04](HTTP-FMT-04.md) | Content-Type принимается на веру | `MUST` | `сделано` |
| [HTTP-FMT-05](HTTP-FMT-05.md) | `.as()` выбирает формат | `MUST` | `сделано` |
| [HTTP-FMT-06](HTTP-FMT-06.md) | XML — плагин | `MUST` | `сделано` |
| [HTTP-FMT-07](HTTP-FMT-07.md) | CSV и TSV — плагин | `SHOULD` | `сделано` |
| [HTTP-FMT-08](HTTP-FMT-08.md) | Форматы приложения | `SHOULD` | `сделано` |
| [HTTP-FMT-09](HTTP-FMT-09.md) | JSON узнаётся по типу целиком | `MUST` | `сделано` |
| [HTTP-FMT-10](HTTP-FMT-10.md) | Сырой ответ | `SHOULD` | `сделано` |
| [HTTP-FMT-11](HTTP-FMT-11.md) | Кодировка не UTF-8 — это плагин | `SHOULD` | `сделано` |
| [HTTP-FMT-12](HTTP-FMT-12.md) | `errorAs` выбирает формат тела ошибки | `SHOULD` | `сделано` |
