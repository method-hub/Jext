# COL-PIPE-07. Проверка по схеме

[English version](../../en/pipeline/COL-PIPE-07.md)

`MUST` · `сделано`

`validate(schema)` принимает любую Standard Schema v1 (Zod, Valibot, ArkType…), не завися от её библиотеки.
Значение, которое прошло проверку, идёт дальше как результат схемы, в обёртке, которую даёт ему `collection()`, с
типом из схемы. Значение, которое не прошло, роняет цепочку с ошибкой по имени `ValidationError`, в которой есть
`issues` и `value`; её сообщение называет первую проблему с путём. Асинхронная схема роняет цепочку с `TypeError`, а
схема, которая бросила ошибку, роняет её с этой ошибкой. На упавшей цепочке схема не запускается (ADR 0008).

Проверяют:

- [`validate`](../../../tests/Unit/Pipeline/validate)
- [Сообщение ошибки](../../../tests/Unit/Abstracts/ValidationError)
- [Разобранный JSON, проверенный схемой](../../../tests/Feature/Collection/Collection.validate.test.ts)
