# HTTP-CLI-06. Плагины через `use`

[English version](../../en/client/HTTP-CLI-06.md)

`MUST` · `сделано`

`extend({ use: [plugins] })` добавляет клиенту возможности, а типы клиента и его запросов следуют за плагинами: метод
неподключённого плагина не компилируется.

Проверяют:

- [Unit: Http.extend.use.types](../../../tests/Unit/Http/Http.extend.use.types.test.ts)
- [Unit: Kit](../../../tests/Unit/Root/Kit/)
- [Feature: Http.core](../../../tests/Feature/Http/)
