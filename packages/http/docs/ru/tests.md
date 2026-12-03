# Тесты

[English version](../en/tests.md)

| Вид | Файлы | Что проверяют |
| --- | --- | --- |
| Unit | `tests/Unit/Parsers/<Name>Parser/<Name>Parser.<method>.<case>.test.ts`, `Unit/Root/Root.<method>.<case>.test.ts`, `Unit/Root/Picker/…`, `Unit/Root/Kit/…`, `Unit/Http/Http.<method>.<case>.test.ts`, `Unit/Request/<Class>/…`, `Unit/Error/<Class>/…`, `Unit/Delivery/<Class>/…`, `Unit/Transport/<Class>/…` | один декодер, цепочку, `Picker`, фасад, объект запроса (с заглушкой `Sender`), `Encoder`, `QueryString`, ошибки; `fetch` только через `vi.spyOn` в `Unit/Http` |
| Feature | `tests/Feature/Http/Http.<case>.test.ts` | `http` (с плагином, который нужен случаю: `http.extend({ use: [csv] })`; `Http.core.*` без плагинов) целиком против `node:http`-сервера, запущенного в файле, без моков ([ADR 0014](../../../../.github/docs/adr/ru/0014-feature-tests-without-mocks.md)) |
| Feature | `tests/Feature/Examples/Examples.<subject>.<case>.test.ts` | каждый урок из `examples/`: шесть вариантов против сервера уроков возвращают одно значение |
| Integration | `tests/Integration/Http/Http.<method>.<case>.test.ts` | настоящие запросы к серверу `node:http`, который файл поднимает в `beforeAll` ([ADR 0003](../../adr/ru/0003-local-test-server.md)); фикстуры лежат в `tests/Integration/__fixtures__` |
| Feature | `tests/Feature/Dist/Dist.plugins.test.ts` | собранный пакет (`vite build --mode size` во временную папку) со всеми плагинами против `node:http`-сервера: формат плагина, статус ошибки, dedupe и поток, чтобы шаг сборки вроде сокращения приватных имён не мог его сломать ([ADR 0013](../../adr/ru/0013-private-names.md)) |
| Size | `tests/Size/Http/Http.core.size.test.ts`, `Http.all.size.test.ts` | ядро (`http` без плагинов) в том виде, в каком оно публикуется: собранное `vite build --mode size` во временную папку, затем собранное esbuild для браузера, минифицированное и сжатое gzip, укладывается в 4096 байт; ядро со всеми плагинами (без `fast-xml-parser`, необязательной peer-зависимости) в 12288 байт, а каждый плагин в 2048 байт сверх ядра; ofetch, ky и axios измеряются и выводятся рядом ([ADR 0016](../../../../.github/docs/adr/ru/0016-size-tests.md), [ADR 0018](../../../../.github/docs/adr/ru/0018-size-budgets.md), [HTTP-NFR-01](../../spec/ru/quality/HTTP-NFR-01.md)) |
| Performance | `tests/Performance/Http/Http.<method>.<case>.perf.test.ts` | время одного запроса jext рядом с `fetch`, ky, ofetch и axios через [tinybench](https://github.com/tinylibs/tinybench); `fetch` отвечает из памяти, поэтому таблица показывает работу каждого клиента: маленькое и большое тело JSON, POST, клиент с базовым URL, заголовком и хуком, 404, JSON без `Content-Type`, восемь запросов `api.all()` по четыре; каждый вариант обязан вернуть одно и то же значение. Запуск: `npm run tests:performance`; таблица выводится, CI на ней не падает ([HTTP-NFR-03](../../spec/ru/quality/HTTP-NFR-03.md)) |

Один файл это один сценарий. Рядом с позитивными лежат негативные кейсы: парсер не принимает чужой тип, `wrap`
отклоняет битое тело (невалидный JSON или NDJSON, чужой boundary в multipart), поток SSE падает посередине,
парсер в цепочке бросает ошибку, `fetch` отклонён или отменён, сервер рвёт соединение, присылает меньше
`Content-Length` или не слушает порт, тело не в формате из `.as()`, данные не прошли схему или схема бросает, XHR упал или отменён, в XHR передано потоковое тело, попытка
упала по таймауту, повторы закончились, вызывающий код отменил запрос во время паузы перед повтором, `http.sse()` получил статус
ошибки, ответ не в формате потока событий или данные не в JSON, поток оборвался без переподключений или они
закончились, хук бросил ошибку, один из вызывающих кодов общего запроса отменил его. Тесты `EventStream` используют
заглушку `Streamer`. `npm run tests:http` запускает всё из корня; `npm run tests:size:http` запускает size-тесты
и выводит все размеры, которые они измерили. Тест, которому нужен плагин, импортирует его так же, как приложение,
`@metapraxis/jext-http/<name>`; алиас указывает на `plugins/<name>.ts`.
