# Ошибки

[English version](../en/errors.md)

`send<T, E>()` возвращает `Result<T, E>`: `{ data: T, error: null, response: Response }` или
`{ data: null, error: HttpError<E> }`. Исключений нет, поэтому один `if (error)` обрабатывает любой сбой, а после него
TypeScript (со `strictNullChecks`) знает, что `data` это `T`, а `response` это ответ 2xx, для статуса и заголовков
([ADR 0017](../../adr/ru/0017-fetch-options-and-response.md)). При ошибке ответ, если он был, лежит в
`error.response`.

| Что случилось | `error.status` | `error.data` | `error.response` | `error.cause` |
| --- | --- | --- | --- | --- |
| 2xx, тело разобрано | ошибки нет | | | |
| 4xx, 5xx | статус | тело ошибки, разобранное той же цепочкой или форматом [`errorAs`](formats.md#формат-тела-ошибки-erroras), `null`, если разобрать нельзя | `Response` | — |
| ответа нет: сеть, CORS, отмена | `0` | `null` | `null` | отказ `fetch` (последний после повторов) |
| попытка дольше `.timeout()` | `0`, сообщение `The request timed out after N ms` | `null` | `null` | `TimeoutError` |
| попытка дольше `.timeout()`, пока читалось тело | статус, сообщение `The request timed out after N ms` | `null` | `Response` | `TimeoutError` |
| сигнал вызывающего кода истёк (`.signal(AbortSignal.timeout(ms))`) | `0`, сообщение `The request timed out` | `null` | `null` | `TimeoutError` |
| 2xx, но тело не читается или не разбирается (в том числе в формате из `.as()`) | статус | `null` | `Response` | ошибка (`SyntaxError`, `TypeError`) |
| `.as()` с форматом, слушатель прогресса или `dedupe`, чей плагин не стоит (вызов из JavaScript; TypeScript такое не компилирует) | `0`, сообщение `No plugin adds "<feature>": install it with http.extend({ use: [plugin] })` | `null` | `null` | — |
| 2xx, данные не прошли `.schema()`: `ValidationError` | статус | `null` | `Response` | — (вместо него `issues` и `value`) |
| 2xx, `validate()` схемы бросает | статус | `null` | `Response` | брошенная ошибка |
| хук `beforeRequest` бросил ошибку, сообщение `A beforeRequest hook failed` | `0` | `null` | `null` | ошибка хука |
| хук `afterResponse` бросил ошибку, сообщение `An afterResponse hook failed` | статус | `null` | `Response` | ошибка хука |
| общий запрос (`.dedupe()`) отменён сигналом этого вызывающего кода | `0` | `null` | `null` | `AbortError` |

`http.sse()` бросает такой же `HttpError` из своего `for await`, потому что у потока нет результата, который можно
вернуть: каждый случай описан в разделе [Переподключение](streams.md#переподключение).

```ts
const { data, error } = await http.send<User, { message: string }>('/api/users/42');

if (error) {
    return error.status === 404 ? showNotFound(error.data?.message) : showOffline();
}

render(data.name);
```

`HttpError` наследует `Error`, его `name` это `HttpError`, так что его можно бросить или залогировать как обычно.
Тело `error.response` к этому моменту уже прочитано. `ValidationError` наследует `HttpError`, поэтому
`if (error)` ловит и его, а `error instanceof ValidationError` позволяет его отличить.

`JSON.stringify(error)` через `toJSON()` даёт `{ name, message, status, url, data }`, для логов и трекеров ошибок;
`ValidationError` добавляет `issues` и `value`. Ответ и причина не входят: ни то, ни другое не превращается в JSON.

`.unwrap()` превращает результат в throw для кода, которому он нужен: возвращает данные и бросает ошибку
([`unwrap()`](requests.md#unwrap-данные-или-throw)).

`http.sse()` на клиенте без плагина sse бросает ту же `HttpError` вместо того, чтобы вернуть поток: результата, куда её
положить, у него нет ([Плагины](plugins.md#возможность-без-своего-плагина)).
