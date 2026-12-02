# Тесты

[English version](../en/tests.md)

| Вид | Файлы | Что проверяют |
| --- | --- | --- |
| Unit | `tests/Unit/Parsers/<Name>Parser/<Name>Parser.<method>.<case>.test.ts`, `Unit/Root/Root.<method>.<case>.test.ts`, `Unit/Root/Picker/…`, `Unit/Http/Http.<method>.<case>.test.ts`, `Unit/Request/<Class>/…`, `Unit/Error/<Class>/…`, `Unit/Delivery/<Class>/…`, `Unit/Transport/<Class>/…` | один декодер, цепочку, `Picker`, фасад, объект запроса (с заглушкой `Sender`), `Encoder`, `QueryString`, ошибки; `fetch` только через `vi.spyOn` в `Unit/Http` |
| Feature | `tests/Feature/Http/Http.<case>.test.ts` | `http` целиком против `node:http`-сервера, запущенного в файле, без моков ([ADR 0014](../../../../.github/docs/adr/ru/0014-feature-tests-without-mocks.md)) |
| Feature | `tests/Feature/Examples/Examples.<subject>.<case>.test.ts` | каждый урок из `examples/`: шесть вариантов против сервера уроков возвращают одно значение |
| Integration | `tests/Integration/Http/Http.<method>.<case>.test.ts` | настоящие запросы к серверу `node:http`, который файл поднимает в `beforeAll` ([ADR 0003](../../adr/ru/0003-local-test-server.md)); фикстуры лежат в `tests/Integration/__fixtures__` |

Один файл это один сценарий. Рядом с позитивными лежат негативные кейсы: парсер не принимает чужой тип, `wrap`
отклоняет битое тело (невалидный JSON или NDJSON, чужой boundary в multipart), поток SSE падает посередине,
парсер в цепочке бросает ошибку, `fetch` отклонён или отменён, сервер рвёт соединение, присылает меньше
`Content-Length` или не слушает порт, тело не в формате из `.as()`, данные не прошли схему или схема бросает, XHR упал или отменён, в XHR передано потоковое тело, попытка
упала по таймауту, повторы закончились, вызывающий код отменил запрос во время паузы перед повтором, `http.sse()` получил статус
ошибки, ответ не в формате потока событий или данные не в JSON, поток оборвался без переподключений или они
закончились, хук бросил ошибку, один из вызывающих кодов общего запроса отменил его. Тесты `EventStream` используют
заглушку `Streamer`. `npm run tests:http` запускает всё из корня.
