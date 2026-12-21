# JEXT-TEST-02. Feature-тесты без моков

[English version](../../en/tests/JEXT-TEST-02.md)

`MUST` · `сделано`

Feature-тесты прогоняют целый срез через публичный API без моков: для http — против локального сервера на
`node:http`, который поднимает тестовый файл ([ADR 0014](../../../adr/ru/0014-feature-tests-without-mocks.md)). 
Тесты уроков http так же поднимают сервер уроков и направляют на него уроки через `useApi()` из `examples/api`.

Проверяют:

- [Feature: http](../../../../../packages/http/tests/Feature/Http/)
- [Feature: уроки http](../../../../../packages/http/tests/Feature/Examples/)
- [Feature: collection](../../../../../packages/collection/tests/Feature/)
- [Feature: jext](../../../../../tests/Feature/Jext/)
