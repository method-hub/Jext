# JEXT-TEST-01. Tests with every change

[Русская версия](../../ru/tests/JEXT-TEST-01.md)

`MUST` · `done`

Every change comes with tests in the same pull request, of the right type (unit, integration, feature, browser,
performance, size), with negative cases next to the positive ones. Tests never reach the internet
([ADR 0005](../../../adr/en/0005-test-taxonomy.md), [ADR 0010](../../../adr/en/0010-all-tests-vitest.md)).
