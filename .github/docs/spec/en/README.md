# Specification of Jext

[Русская версия](../ru/README.md)

What every package of the repository must do, whatever it is about. Each package adds its own requirements in
`packages/<pkg>/spec/` ([http](../../../../packages/http/spec/en/README.md)). Levels, statuses and ids work as there:
`MUST` or `SHOULD`; `done` or `planned`; an id `JEXT-<AREA>-NN` never changes. Each area is
a folder with a `README.md` index, each requirement a file named by its id (`code/JEXT-CODE-04.md`).

## Areas

| Area | | Requirements | done |
| --- | --- | --- | --- |
| [JEXT-GOAL](goal/README.md) | The goal | 4 | 2 |
| [JEXT-CODE](code/README.md) | Code | 4 | 3 |
| [JEXT-TEST](tests/README.md) | Tests | 2 | 2 |
| [JEXT-PLAT](platforms/README.md) | Platforms and builds | 2 | 2 |
| [JEXT-DOC](docs/README.md) | Documentation | 1 | 1 |
