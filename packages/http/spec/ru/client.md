# HTTP-CLI. Клиенты

[English version](../en/client.md)

Настройки, общие для всех запросов клиента, созданного через `http.extend()`.

## HTTP-CLI-01

`MUST` · `сделано`

`extend(options)` возвращает новый клиент и не меняет тот, на котором его вызвали; глобальных настроек по умолчанию нет.

Проверяют:

- [Unit: Http.extend.immutable](../../tests/Unit/Http/Http.extend.immutable.test.ts)
- урок [53.client.extend.nested](../../examples/53.client.extend.nested/ru.md)

## HTTP-CLI-02

`MUST` · `сделано`

`baseUrl` добавляется перед относительным строковым URL ровно с одним слешем; абсолютный URL и `Request` используются
как есть.

Проверяют:

- [Unit: Http.extend.base-url](../../tests/Unit/Http/Http.extend.base-url.test.ts)
- [Unit: Http.extend.base-url.absolute](../../tests/Unit/Http/Http.extend.base-url.absolute.test.ts)
- [Unit: BaseUrl](../../tests/Unit/Request/BaseUrl/)
- урок [50.client.base-url](../../examples/50.client.base-url/ru.md)

## HTTP-CLI-03

`MUST` · `сделано`

Заголовки клиента сливаются, повторно заданный заголовок побеждает, а заголовки запроса стоят выше заголовков клиента.

Проверяют:

- [Unit: Http.extend.headers](../../tests/Unit/Http/Http.extend.headers.test.ts)
- урок [51.client.auth](../../examples/51.client.auth/ru.md)

## HTTP-CLI-04

`MUST` · `сделано`

Расширение расширенного клиента сохраняет его настройки; заданные повторно `baseUrl`, `timeout`, `retry` и `dedupe`
заменяют прежние значения.

Проверяют:

- [Unit: Http.extend.nested](../../tests/Unit/Http/Http.extend.nested.test.ts)
- [Unit: Http.extend.replace](../../tests/Unit/Http/Http.extend.replace.test.ts)

## HTTP-CLI-05

`MUST` · `сделано`

`hooks.beforeRequest` и `hooks.afterResponse` выполняются по порядку вокруг каждого запроса, один раз на запрос, а не на
повтор; `extend()` добавляет новые хуки после старых; хук, который бросает исключение, завершает запрос с `HttpError`.

Проверяют:

- [Unit: Http.extend.hooks.order](../../tests/Unit/Http/Http.extend.hooks.order.test.ts)
- [Unit: Http.send.hooks.retry](../../tests/Unit/Http/Http.send.hooks.retry.test.ts)
- [Unit: Http.send.hooks.before-request.throws](../../tests/Unit/Http/Http.send.hooks.before-request.throws.test.ts)
- урок [52.client.hooks.refresh-token](../../examples/52.client.hooks.refresh-token/ru.md)

## HTTP-CLI-06

`MUST` · `в плане`

`extend({ use: [plugins] })` добавляет клиенту возможности, а типы клиента и его запросов следуют за плагинами: метод
неподключённого плагина не компилируется.
