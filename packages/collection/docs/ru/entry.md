# Вход: `collection()` выбирает обёртку по типу значения

[English version](../en/entry.md)

```mermaid
flowchart LR
    V(["collection(value)"]) --> A{isArray?}
    A -- yes --> AE["ArrayExtensions#lt;T#gt;"]
    A -- no --> S{isString?}
    S -- yes --> SE[StringExtensions]
    S -- no --> N{isNumber?}
    N -- yes --> NE[NumberExtensions]
    N -- no --> B{isBoolean?}
    B -- yes --> BE[BooleanExtensions]
    B -- no --> O{isObject?}
    O -- yes --> OE["ObjectExtensions#lt;T#gt;"]
    O -- no --> U[undefined]
```

Код: `index.ts`, который вызывает `src/Abstracts/wrapAny.ts`; проверки типов в `src/types.ts`. Массивы тоже
объекты, поэтому их проверяют раньше `isObject` (`Set`, `Map`, `Date` или `RegExp` получают `ObjectExtensions`; обёртки
Set и Map живут в [плагинах](plugins.md)). Любое другое
значение (`null`, `undefined`, функция, bigint, symbol) возвращает `undefined`. `pipe`, `choose` и `catch` выбирают
обёртку своего результата так же, но такое значение отдают как есть. При заворачивании
значение не копируется: `collection(array).get()` возвращает тот же массив. Каждый метод, который что-то меняет,
работает на копии.

```ts
collection([1, 2]);                 // ArrayExtensions<number>
collection('abc');                  // StringExtensions
collection(42);                     // NumberExtensions
collection(true);                   // BooleanExtensions
collection(new Set([1]));           // ObjectExtensions<Set<number>>: SetExtensions это плагин
collection({ a: 1 });               // ObjectExtensions<{ a: number }>
```
