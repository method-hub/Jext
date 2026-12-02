# HTTP-STR-02. Любой метод, тело и заголовки

[English version](../../en/streams/HTTP-STR-02.md)

`MUST` · `сделано`

Поток может быть GET или POST с телом и любыми заголовками, чего не умеет `EventSource`.

Проверяют:

- [Integration: Http.sse.post](../../../tests/Integration/Http/Http.sse.post.test.ts)
- урок [82.sse.post](../../../examples/82.sse.post/ru.md)
