# Conditionals: steps receive the wrapper

[Русская версия](../ru/conditionals.md)

`when`, `unless`, `alt` and `cond` take a **condition** and **steps**:

- a condition is a boolean or a predicate over the raw value, `(value: T) => boolean`; it must not change the value;
- a step is `(self: W) => W`: it receives the wrapper and returns a wrapper of the same type.

Because the step receives the wrapper, every method of the type is available in it, and the result keeps the type
of the chain:

```ts
collection([3, 1, 2])
    .when((array) => array.length > 2, (self) => self.filter((n) => n > 1)) // ArrayExtensions<number>
    .map((n) => n * 10)
    .get(); // [30, 20]
```

| Method                          | Runs                                                      | Returns when nothing runs |
| ------------------------------- | --------------------------------------------------------- | ------------------------- |
| `when(condition, step)`         | `step` when the condition holds                           | the same instance         |
| `unless(condition, step)`       | `step` when the condition does not hold                   | the same instance         |
| `alt(condition, left, right)`   | `left` when it holds, `right` otherwise; always one       | —                         |
| `cond(cases, otherwise?)`       | the step of the first `[condition, step]` pair that holds | `otherwise(self)`, or the same instance without it |
| `chain(...steps)`               | always, 1 to 5 steps in order; may return anything       | —                         |
| `tap(logger)`                   | `logger(value)` for a side effect                         | always the same instance  |
| `whenEmpty(step)`               | `step` when the value is empty                            | the same instance         |
| `whenNotEmpty(step)`            | `step` when the value is not empty                        | the same instance         |
| `otherwise(fallback)`           | a wrapper of `fallback` when the value is empty           | the same instance         |

"Empty" is `blank()`, which every `<T>Pipeline` implements: no elements for an array, a set and a map, no own keys
for an object, `''` for a string (spaces are content: write `.trim().whenEmpty(…)`), `NaN` for a number; a boolean is
never empty.

```ts
collection(tags).filter(Boolean).otherwise(['untagged']).toString(', ');
collection<string>([]).whenEmpty((self) => self.push('guest')).get(); // ['guest']
```

```mermaid
flowchart LR
    W[wrapper] --> C{condition holds?}
    C -- "when: yes / unless: no" --> S["step(self)"] --> R[wrapper of the same type]
    C -- "when: no / unless: yes" --> W2[the same instance]
```

`cond` checks the pairs in order and stops at the first match; later steps never run:

```ts
collection(150).cond(
    [
        [(n) => n < 0, (self) => self.clamp(0, 0)],
        [(n) => n > 100, (self) => self.clamp(0, 100)],
    ],
    (self) => self, // optional otherwise
).get(); // 100
```

A step cannot change the type of the value: on an `ObjectExtensions<{ name: string }>` a step that adds `age` does
not compile. Declare the wider type up front (`collection<{ name: string; age?: number }>(user)`) or use `chain`,
whose steps may return any value: `chain((self) => self.get(), (user) => collection({ ...user, age: 30 }))`.
