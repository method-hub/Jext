# HTTP-NFR-03. Накладные расходы на запрос

[English version](../../en/quality/HTTP-NFR-03.md)

`SHOULD` · `сделано`

Работа, которую jext добавляет к одному запросу (сборка, хуки, декодирование), измеряется против ky, ofetch и axios с
замоканным `fetch` и не медленнее их.

Замер от 2026-12-02, Node 24, `fetch` отвечает из памяти, медиана одного запроса в мкс (средняя из трёх прогонов):
маленький объект JSON, jext 7,22, ofetch 7,04, ky 21,16, axios 40,83; массив JSON на 412 КБ, jext 2195, ofetch 2703;
POST с телом JSON, jext 15,65, ofetch 16,14; клиент с базовым URL, заголовком и хуком `beforeRequest`, jext 11,34,
ofetch 11,68; 404 с телом JSON, jext 10,07, ofetch 16,96. Замер от 2026-12-03 тем же способом: массив JSON из 200 пользователей без `Content-Type` (jext угадывает формат по телу),
jext 60,6, ofetch 51,6, ky 64,4, axios 82,7; восемь GET-запросов по четыре одновременно (`api.all(requests, { limit: 4 })`
плагина queue против пула воркеров с сигналом из урока 65), jext 69,2, ofetch 60,4, ky 202,4, axios 428,3. В этих двух
случаях jext отстаёт от ofetch примерно на 15%: угадывание читает копию тела (`response.clone()`), а группа ведёт каждый
запрос через свою очередь с сигналом, который отменяет остальные. Разница меньше примерно 5% это шум прогона.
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
