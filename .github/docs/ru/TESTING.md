# Эталонные тесты

[English version](../en/TESTING.md)

По одному эталонному тесту на каждый тип. Прежде чем писать тест, откройте эталон его типа и напишите свой так же:
тот же порядок блоков, те же имена, тот же Arrange-Act-Assert. Правила, на которых они стоят, — в
[AGENTS.md › Tests](../../../AGENTS.md#tests), раскладка — в [Архитектура › Тесты](ARCHITECTURE.md#тесты).

## Что показывает каждый эталон

- **Один сценарий на файл**, имя `<Subject>.<method>.<case>.test.ts`: каждая точка — более узкая область, дефис только
  соединяет слова одного сегмента.
- **Имя читается как предложение**: `describe('<Subject>.<method> should <result>')` и `it('when <condition>')`.
- **Порядок внутри `describe` — порядок выполнения**: объявления, `beforeAll`, `beforeEach`, `it`, `afterEach`,
  `afterAll`.
- **Arrange-Act-Assert** внутри `it`, разделённые пустыми строками; Act — одна строка.
- **Негативный случай рядом с позитивным**, в своём файле.
- **Явные дженерики** (`http.send<{ id: number }>(url)`) и импорт через алиасы `@Http/*`, `@Collection/*`;
  feature-тесты импортируют пакет так же, как приложение.

## Эталоны

| Тип | Файл | Что взять из него |
| --- | --- | --- |
| Unit, позитивный | [BinaryParser.parse.accept](../../../packages/http/tests/Unit/Parsers/BinaryParser/BinaryParser.parse.accept.test.ts) | самый маленький полный тест: настоящий `Response`, один вызов, одна проверка; `it.each` для одного сценария на нескольких входах |
| Unit, негативный | [BinaryParser.parse.reject](../../../packages/http/tests/Unit/Parsers/BinaryParser/BinaryParser.parse.reject.test.ts) | негативный случай отдельным файлом рядом с позитивным, той же формы |
| Unit с моком | [Http.send.error.body.undecodable](../../../packages/http/tests/Unit/Http/Http.send.error.body.undecodable.test.ts) | мок `fetch` в `beforeEach`, `vi.restoreAllMocks()` в `afterEach`; в `it` только Act и Assert |
| Integration | [Http.get.retry](../../../packages/http/tests/Integration/Http/Http.get.retry.test.ts) | локальный сервер `node:http` в `beforeAll`, закрывается в `afterAll`; сброс состояния в `beforeEach`; ленивый запрос: собрать его — Arrange, дождаться — Act |
| Feature | [Http.error.problem-json](../../../packages/http/tests/Feature/Http/Http.error.problem-json.test.ts) | публичное API от вызова до результата, без моков: сервер отвечает то, что нужно сценарию, тест импортирует `@metapraxis/jext-http` |
| Browser | [Http.post.upload-progress](../../../packages/http/tests/Browser/Http/Http.post.upload-progress.test.ts) | только то, чего не покажет jsdom (настоящий прогресс отправки `XMLHttpRequest`), через `/__test/echo` браузерного тестового сервера |
| Scenario | [Stampede.one-request](../../../packages/http/tests/Scenario/Load/Stampede/Stampede.one-request.test.ts) | комментарий-шапка (что происходит, что должно выполняться, зачем, что покрывает), публичное API с плагинами, которые ставит настоящее приложение, сервер, считающий, что получил; `describe` называет инвариант, `it` — ситуацию |

У тестов производительности и размера эталона пока нет: он появится вместе с тестами производительности модуля Array
пакета `collection`.

## Так не надо

- Act на нескольких строках (`controller.abort()` и `await` порознь) или проверка, приклеенная к Act без пустой строки.
- Тест того, чего объект сделать не может: `equal` не меняет свой вход, поэтому «сохраняет исходник» о нём ничего не
  доказывает.
- Один шаблон на все функции (`when applied to a representative array` на `[1, 2]`): у каждой функции свои случаи её
  поведения, пустой вход и неверный.
- Браузерный тест для обычной логики, которую Node показывает так же.
