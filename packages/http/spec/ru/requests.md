# HTTP-REQ. Запросы

[English version](../en/requests.md)

Как запрос собирается и отправляется: методы-помощники, объект запроса, тело, параметры и заголовки.

## HTTP-REQ-01

`MUST` · `сделано`

`http.get/head/delete(url, options?)` возвращают `HttpRequest`, `http.post/put/patch(url, options?)` — `BodyRequest`.
`body()` есть только у `BodyRequest`: `http.get(url).body()` не компилируется.

Проверяют:

- [Unit: Http.get.body.forbidden](../../tests/Unit/Http/Http.get.body.forbidden.test.ts)
- [Unit: Http.request.method](../../tests/Unit/Http/Http.request.method.test.ts)
- урок [01.get.json](../../examples/01.get.json/ru.md)
- урок [10.post.json](../../examples/10.post.json/ru.md)

## HTTP-REQ-02

`MUST` · `сделано`

Запрос ленивый: ничего не отправляется, пока его не ждут через `await`, и отправляется он только один раз; повторный
`await` даёт тот же результат.

Проверяют:

- [Unit: FluentRequest.then.lazy](../../tests/Unit/Request/FluentRequest/FluentRequest.then.lazy.test.ts)
- [Unit: FluentRequest.reuse](../../tests/Unit/Request/FluentRequest/FluentRequest.reuse.test.ts)

## HTTP-REQ-03

`MUST` · `сделано`

Запрос неизменяемый: каждый метод цепочки возвращает новый запрос, так что подготовленный запрос можно переиспользовать
и передавать.

Проверяют:

- [Unit: FluentRequest.immutable](../../tests/Unit/Request/FluentRequest/FluentRequest.immutable.test.ts)

## HTTP-REQ-04

`MUST` · `сделано`

У каждого метода цепочки есть опция с тем же именем, и обе формы строят один и тот же запрос.

Проверяют:

- [Unit: Http.get.options](../../tests/Unit/Http/Http.get.options.test.ts)
- [Unit: Http.post.options](../../tests/Unit/Http/Http.post.options.test.ts)
- [Unit: FluentRequest.options](../../tests/Unit/Request/FluentRequest/FluentRequest.options.test.ts)

## HTTP-REQ-05

`MUST` · `сделано`

`body()` выбирает кодирование по значению: `FormData`, `URLSearchParams`, `Blob`, буферы, потоки и строки уходят как
есть; любое другое значение уходит как JSON с `Content-Type: application/json`, если вызывающий сам не задал
Content-Type.

Проверяют:

- [Unit: Encoder](../../tests/Unit/Request/Encoder/)
- урок [10.post.json](../../examples/10.post.json/ru.md)
- урок [11.post.form-data](../../examples/11.post.form-data/ru.md)
- урок [12.post.urlencoded](../../examples/12.post.urlencoded/ru.md)
- урок [13.post.file](../../examples/13.post.file/ru.md)

## HTTP-REQ-06

`MUST` · `сделано`

`query()` кодирует значения, пропускает `null` и `undefined`, повторяет ключ для массива и сохраняет параметры и
`#fragment`, которые уже есть в URL.

Проверяют:

- [Unit: QueryString](../../tests/Unit/Request/QueryString/)
- урок [02.get.query](../../examples/02.get.query/ru.md)

## HTTP-REQ-07

`MUST` · `сделано`

`headers()` добавляет заголовки, повторно заданный заголовок заменяет прежний; `signal()` и `keepalive()` передаются в
`fetch`.

Проверяют:

- [Unit: FluentRequest.headers.merge](../../tests/Unit/Request/FluentRequest/FluentRequest.headers.merge.test.ts)
- [Unit: FluentRequest.signal](../../tests/Unit/Request/FluentRequest/FluentRequest.signal.test.ts)
- урок [03.get.headers](../../examples/03.get.headers/ru.md)

## HTTP-REQ-08

`MUST` · `сделано`

`http.send(url, init, options?)` остаётся низкоуровневым вызовом: принимает URL или `Request` и настройки `fetch`;
`Request` отправляется как есть.

Проверяют:

- [Unit: Http.send.options](../../tests/Unit/Http/Http.send.options.test.ts)
- [Unit: Http.send.default-options](../../tests/Unit/Http/Http.send.default-options.test.ts)
