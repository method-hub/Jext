# HTTP-NFR-05. Браузеры и Node

[English version](../../en/quality/HTTP-NFR-05.md)

`MUST` · `сделано`

Пакет работает в актуальных Chromium, Firefox и WebKit (это проверяют браузерные тесты) и в Node; нижнюю границу задаёт
`AbortSignal.any`: Chrome 116, Firefox 124, Safari 17.4, Node 20.3.

Проверяют:

- [Browser: Http](../../../tests/Browser/Http/)
