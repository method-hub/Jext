# JEXT-GOAL-01. Speed

[Русская версия](../../ru/goal/JEXT-GOAL-01.md)

`MUST` · `done` for collection, `planned` for http

A new or changed hot method has a performance test against the competitors in
`packages/<pkg>/tests/Performance/` (collection: lodash, es-toolkit, remeda, ramda) and is no slower than them and no
slower than before; the numbers go into the pull request. Performance tests measure and never gate CI.
