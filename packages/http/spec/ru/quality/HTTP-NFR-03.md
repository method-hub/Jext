# HTTP-NFR-03. Накладные расходы на запрос

[English version](../../en/quality/HTTP-NFR-03.md)

`SHOULD` · `сделано`

Работа, которую jext добавляет к одному запросу (сборка, хуки, декодирование), измеряется против ky, ofetch и axios с
замоканным `fetch` и не медленнее их.

Замер от 2026-12-02, Node 24, `fetch` отвечает из памяти, медиана одного запроса в мкс (средняя из трёх прогонов):
маленький объект JSON, jext 7,22, ofetch 7,04, ky 21,16, axios 40,83; массив JSON на 412 КБ, jext 2195, ofetch 2703;
POST с телом JSON, jext 15,65, ofetch 16,14; клиент с базовым URL, заголовком и хуком `beforeRequest`, jext 11,34,
ofetch 11,68; 404 с телом JSON, jext 10,07, ofetch 16,96.

Локальные замеры 2026-12-03 на Node 24.22.3 в мкс. Для исходной версии взята медиана пяти медиан на `d61339b`, для остальных столбцов — медиана трёх медиан на обновлённом коде.

| Сценарий | Jext до | Jext после | ofetch | ky | axios | fetch |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Восемь GET, лимит четыре | 50.08 | 41.30 | 42.28 | 195.08 | 455.29 | 33.46 |
| 200 записей JSON без Content-Type | 74.81 | 68.67 | 70.08 | 95.12 | 116.22 | 65.78 |

Группа ограничивает число воркеров. Когда JSON последним может принять ответ без типа, декодер читает байты один раз. Разница в пределах примерно 5% сопоставима с шумом.
Тесты выводят
таблицу и не роняют CI ([Уроки › Скорость](../../../examples/RUADME.md#скорость)).

Проверяют:

- [Performance: Http.get.json.small](../../../tests/Performance/Http/Http.get.json.small.perf.test.ts)
- [Performance: Http.get.json.large](../../../tests/Performance/Http/Http.get.json.large.perf.test.ts)
- [Performance: Http.post.json](../../../tests/Performance/Http/Http.post.json.perf.test.ts)
- [Performance: Http.get.client](../../../tests/Performance/Http/Http.get.client.perf.test.ts)
- [Performance: Http.get.error.not-found](../../../tests/Performance/Http/Http.get.error.not-found.perf.test.ts)
- [Performance: Http.get.json.untyped](../../../tests/Performance/Http/Http.get.json.untyped.perf.test.ts)
- [Performance: Http.all.limit](../../../tests/Performance/Http/Http.all.limit.perf.test.ts)
