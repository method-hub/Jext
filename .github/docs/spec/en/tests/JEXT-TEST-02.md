# JEXT-TEST-02. Feature tests without mocks

[Русская версия](../../ru/tests/JEXT-TEST-02.md)

`MUST` · `done`

Feature tests run a whole slice through the public API without mocks: for http, against a local `node:http`
server started by the test file ([ADR 0014](../../../adr/en/0014-feature-tests-without-mocks.md)). The lesson tests of http
start the lesson server the same way and point the lessons at it with `useApi()` of `examples/api`.

Proved by:

- [Feature: http](../../../../../packages/http/tests/Feature/Http/)
- [Feature: lessons of http](../../../../../packages/http/tests/Feature/Examples/)
- [Feature: collection](../../../../../packages/collection/tests/Feature/)
- [Feature: jext](../../../../../tests/Feature/Jext/)
