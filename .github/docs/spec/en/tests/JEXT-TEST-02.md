# JEXT-TEST-02. Feature tests without mocks

[Русская версия](../../ru/tests/JEXT-TEST-02.md)

`MUST` · `planned`

Feature tests run a whole slice through the public API without mocks: for http, against a local `node:http`
server started by the test file ([ADR 0014](../../../adr/en/0014-feature-tests-without-mocks.md)). The feature tests
of http run without mocks (`packages/http/tests/Feature/Http/`); its lesson tests still replace the lesson server
address with `vi.mock`.
