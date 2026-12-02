# COL-PIPE-02. Ошибка едет по цепочке

[English version](../../en/pipeline/COL-PIPE-02.md)

`MUST` · `сделано`

Ошибка, которую бросил колбэк метода, возвращающего обёртку, не выходит из цепочки: метод возвращает упавшую
цепочку, на которой все методы, возвращающие обёртку, ничего не делают. `catch(handler)` восстанавливает её
значением, которое вернул обработчик; `result()` завершает любую цепочку как `{ data, error }`;
`assert(predicate, error)` переводит цепочку в ошибку, ничего не бросая. Без `catch` метод, который завершает цепочку
сырым значением (`get`, `toJson`, `first`…), бросает исходную ошибку. Метод, который сам отдаёт сырое значение,
выпускает ошибку своего колбэка как есть (ADR 0006).

Проверяют:

- [Упавшая цепочка](../../../tests/Unit/Abstracts/Failure)
- [`catch`](../../../tests/Unit/Pipeline/catch)
- [`assert`](../../../tests/Unit/Pipeline/assert)
- [`result`](../../../tests/Unit/Pipeline/result)
- [Цепочка через collection()](../../../tests/Feature/Collection/Collection.errors.test.ts)
