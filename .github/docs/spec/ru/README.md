# Спецификация Jext

[English version](../en/README.md)

Что обязан уметь каждый пакет репозитория, о чём бы он ни был. Каждый пакет добавляет свои требования в
`packages/<pkg>/spec/` ([http](../../../../packages/http/spec/ru/README.md)). Уровни, статусы и номера работают так же:
`MUST` или `SHOULD`; `сделано` или `в плане`; номер `JEXT-<AREA>-NN` никогда не меняется. Каждая
область — папка с индексом `README.md`, каждое требование — файл с его номером в имени (`code/JEXT-CODE-04.md`).

## Области

| Область | | Требований | сделано |
| --- | --- | --- | --- |
| [JEXT-GOAL](goal/README.md) | Цель | 4 | 2 |
| [JEXT-CODE](code/README.md) | Код | 4 | 3 |
| [JEXT-TEST](tests/README.md) | Тесты | 2 | 1 |
| [JEXT-PLAT](platforms/README.md) | Платформы и сборки | 2 | 2 |
| [JEXT-DOC](docs/README.md) | Документация | 1 | 1 |
