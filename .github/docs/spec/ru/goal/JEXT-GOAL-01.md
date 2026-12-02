# JEXT-GOAL-01. Скорость

[English version](../../en/goal/JEXT-GOAL-01.md)

`MUST` · `сделано` для collection, `в плане` для http

У нового или изменённого горячего метода есть performance-тест против конкурентов в
`packages/<pkg>/tests/Performance/` (для collection: lodash, es-toolkit, remeda, ramda), и он не медленнее их и не
медленнее себя прежнего; цифры идут в pull request. Performance-тесты измеряют и никогда не блокируют CI.
