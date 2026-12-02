# 0005. collection: у булевых значений своя обёртка, и каждая проверка возвращает её

[English version](../en/0005-boolean-wrapper.md)

- Статус: принято
- Дата: 2026-12-03
- Ответственный: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Агент: Claude (Claude Code)

## Контекст

`collection(true)` возвращал `undefined`, а каждая проверка (`every`, `some`, `includes`, `empty`, `equal`, `same`,
`has`, `inRange`, `palindrome`, `toBoolean`) возвращала сырой `boolean`, на котором цепочка заканчивалась. Новому
`is(predicate)` нужно что-то, с чем цепочка продолжится.

## Решение

- Новый тип `BooleanExtensions` с обычной лестницей (`BooleanPipeline`, `BooleanRoot`, пустой `BooleanPrototype`,
  `BooleanExtensions`). Методы: `and`, `or` (второй операнд может быть функцией и читается, только когда нужен, как в
  `&&` и `||`), `xor`, `not`, `choose(onTrue, onFalse)`; преобразования `toString`, `toJson`, `toXML`, `toNumber`,
  `toArray`.
- `collection(value)` проверяет булево после числа: массив, строка, число, булево, Set, Map, объект.
- Каждый метод, который отвечал `boolean`, возвращает `BooleanExtensions`; `Pipeline.is(predicate)` тоже. Сырое
  значение берётся через `get()`.

## Последствия

- Проверка продолжает цепочку: `collection(user).is(isAdmin).choose('Admin', 'User').toXML('role')`.
- Ломающее изменение: код, который использовал результат `every`, `has`, `inRange`… как `boolean`, должен вызвать
  `.get()`. Большую часть показывает TypeScript (`const ok: boolean = list.every(…)` не компилируется).
- Ловушка: обёртка это объект, поэтому `if (list.every(isValid))` всегда `true`. TypeScript этого не показывает, если
  не включено `@typescript-eslint/no-unnecessary-condition`. Это описано в README, RUADME, документации и JSDoc `is`
  и `BooleanExtensions`.
- `not()` отрицает значение, а не условие; отрицание условия по-прежнему `unless` (решение от 2026-10-24).

## Рассмотренные варианты

- Оставить сырые булевы: каждая проверка завершает цепочку, и `is` пришлось бы тоже.
- Два метода, `is` для цепочки и `test` для `if`: два имени для одного вопроса; отложено, пока пользователи не
  попросят.
- `Symbol.toPrimitive` у обёртки: `==` работает, но `if (wrapper)` и `===` не меняются, а TypeScript не пропускает
  `wrapper == true`.
