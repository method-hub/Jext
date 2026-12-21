# Условные методы: шаги получают обёртку

[English version](../en/conditionals.md)

`when`, `unless`, `alt` и `cond` принимают **условие** и **шаги**:

- условие это boolean или предикат над сырым значением, `(value: T) => boolean`; менять значение он не должен;
- шаг это `(self: W) => W`: получает обёртку и возвращает обёртку того же типа.

Шаг получает обёртку, поэтому внутри доступны все методы типа, а результат сохраняет тип цепочки:

```ts
collection([3, 1, 2])
    .when((array) => array.length > 2, (self) => self.filter((n) => n > 1)) // ArrayExtensions<number>
    .map((n) => n * 10)
    .get(); // [30, 20]
```

| Метод                           | Что выполняет                                                    | Что вернёт, если ничего не выполнилось |
| ------------------------------- | ---------------------------------------------------------------- | -------------------------------------- |
| `when(condition, step)`         | `step`, когда условие выполнено                                  | тот же экземпляр                       |
| `unless(condition, step)`       | `step`, когда условие не выполнено                               | тот же экземпляр                       |
| `alt(condition, left, right)`   | `left`, когда выполнено, иначе `right`; всегда ровно один        | —                                      |
| `cond(cases, otherwise?)`       | шаг первой пары `[condition, step]`, чьё условие выполнено       | `otherwise(self)`, а без него тот же экземпляр |
| `chain(...steps)`               | всегда, от 1 до 5 шагов по порядку; может вернуть что угодно     | —                                      |
| `tap(logger)`                   | `logger(value)` ради побочного эффекта                           | всегда тот же экземпляр                |
| `whenEmpty(step)`               | `step`, когда значение пустое                                    | тот же экземпляр                       |
| `whenNotEmpty(step)`            | `step`, когда значение не пустое                                 | тот же экземпляр                       |
| `otherwise(fallback)`           | обёртку `fallback`, когда значение пустое                        | тот же экземпляр                       |

«Пусто» определяет `blank()`, который реализует каждый `<T>Pipeline`: нет элементов у массива, Set и Map, нет
собственных ключей у объекта, `''` у строки (пробелы считаются содержимым: пишите `.trim().whenEmpty(…)`), `NaN` у
числа; boolean пустым не бывает.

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

`cond` проверяет пары по порядку и останавливается на первом совпадении; следующие шаги не запускаются:

```ts
collection(150).cond(
    [
        [(n) => n < 0, (self) => self.clamp(0, 0)],
        [(n) => n > 100, (self) => self.clamp(0, 100)],
    ],
    (self) => self, // otherwise, необязательно
).get(); // 100
```

Шаг не может поменять тип значения: на `ObjectExtensions<{ name: string }>` шаг, который добавляет `age`, не
скомпилируется. Объявите широкий тип заранее (`collection<{ name: string; age?: number }>(user)`) или используйте
`chain`, шаги которого могут вернуть любое значение:
`chain((self) => self.get(), (user) => collection({ ...user, age: 30 }))`.
