# HTTP-STR. Потоки

[English version](../../en/streams/README.md)

Ответы, которые читаются, пока приходят: Server-Sent Events и NDJSON.

| Номер | Требование | Уровень | Статус |
| --- | --- | --- | --- |
| [HTTP-STR-01](HTTP-STR-01.md) | `http.sse()` — ленивый асинхронный итератор | `MUST` | `сделано` |
| [HTTP-STR-02](HTTP-STR-02.md) | Любой метод, тело и заголовки | `MUST` | `сделано` |
| [HTTP-STR-03](HTTP-STR-03.md) | Переподключение | `MUST` | `сделано` |
| [HTTP-STR-04](HTTP-STR-04.md) | Данные события и `.json()` | `MUST` | `сделано` |
| [HTTP-STR-05](HTTP-STR-05.md) | Ошибки потока бросаются | `MUST` | `сделано` |
| [HTTP-STR-06](HTTP-STR-06.md) | Настройки клиента действуют на поток | `MUST` | `сделано` |
| [HTTP-STR-07](HTTP-STR-07.md) | Поток NDJSON | `MUST` | `сделано` |
| [HTTP-STR-08](HTTP-STR-08.md) | SSE — плагин | `MUST` | `сделано` |
| [HTTP-STR-09](HTTP-STR-09.md) | id, retry и тип потока событий следуют формату WHATWG | `MUST` | `сделано` |
| [HTTP-STR-10](HTTP-STR-10.md) | Цикл, остановленный раньше, закрывает соединение | `MUST` | `сделано` |
