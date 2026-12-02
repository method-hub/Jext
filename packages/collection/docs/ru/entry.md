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
    N -- no --> ST{isSet?}
    ST -- yes --> STE["SetExtensions#lt;T#gt;"]
    ST -- no --> M{isMap?}
    M -- yes --> ME["MapExtensions#lt;K, V#gt;"]
    M -- no --> O{isObject?}
    O -- yes --> OE["ObjectExtensions#lt;T#gt;"]
    O -- no --> U[undefined]
```

Код: `index.ts`, проверки типов в `src/types.ts`. Массивы, Set и Map тоже объекты, поэтому их проверяют раньше
`isObject`. Любое другое значение (boolean, `null`, bigint, Date…) пока возвращает `undefined`. При заворачивании
значение не копируется: `collection(array).get()` возвращает тот же массив. Каждый метод, который что-то меняет,
работает на копии.

```ts
collection([1, 2]);                 // ArrayExtensions<number>
collection('abc');                  // StringExtensions
collection(42);                     // NumberExtensions
collection(new Set([1]));           // SetExtensions<number>
collection(new Map([['a', 1]]));    // MapExtensions<string, number>
collection({ a: 1 });               // ObjectExtensions<{ a: number }>
```
