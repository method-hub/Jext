# HTTP-REQ-05. Тело кодируется по значению

[English version](../../en/requests/HTTP-REQ-05.md)

`MUST` · `сделано`

`body()` выбирает кодирование по значению: `FormData`, `URLSearchParams`, `Blob`, буферы, потоки и строки уходят как
есть; любое другое значение уходит как JSON с `Content-Type: application/json`, если вызывающий сам не задал
Content-Type. `ReadableStream` уходит с `duplex: 'half'`, без которого `fetch` в Node и Chromium не отправляет потоковое
тело, и в `send()`, и в потоках `http.sse()` и `http.ndjson()`.

Проверяют:

- [Unit: Encoder](../../../tests/Unit/Request/Encoder/)
- [Feature: Http.post.stream](../../../tests/Feature/Http/Http.post.stream.test.ts),
  [Http.ndjson.stream.upload](../../../tests/Feature/Http/Http.ndjson.stream.upload.test.ts)
- урок [10.post.json](../../../examples/10.post.json/ru.md)
- урок [11.post.form-data](../../../examples/11.post.form-data/ru.md)
- урок [12.post.urlencoded](../../../examples/12.post.urlencoded/ru.md)
- урок [13.post.file](../../../examples/13.post.file/ru.md)
