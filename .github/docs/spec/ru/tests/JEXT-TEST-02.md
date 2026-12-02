# JEXT-TEST-02. Feature-тесты без моков

[English version](../../en/tests/JEXT-TEST-02.md)

`MUST` · `в плане`

Feature-тесты прогоняют целый срез через публичный API без моков: для http — против локального сервера на
`node:http`, который поднимает тестовый файл ([ADR 0014](../../../adr/ru/0014-feature-tests-without-mocks.md)). Тесты
`Feature/Bootstrap` в http пока мокают `fetch`.
