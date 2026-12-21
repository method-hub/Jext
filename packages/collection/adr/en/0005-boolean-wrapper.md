# 0005. collection: booleans get a wrapper, and every check returns it

[Русская версия](../ru/0005-boolean-wrapper.md)

- Status: accepted
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

`collection(true)` returned `undefined`, and every check (`every`, `some`, `includes`, `empty`, `equal`, `same`,
`has`, `inRange`, `palindrome`, `toBoolean`) returned a raw `boolean`, which ended the chain. The new `is(predicate)`
needs something to return that keeps the chain going.

## Decision

- A new type `BooleanExtensions` with the usual ladder (`BooleanPipeline`, `BooleanRoot`, an empty
  `BooleanPrototype`, `BooleanExtensions`). Its methods: `and`, `or` (the second operand may be a function, read only
  when needed, like `&&` and `||`), `xor`, `not`, `choose(onTrue, onFalse)`; conversions `toString`, `toJson`,
  `toXML`, `toNumber`, `toArray`.
- `collection(value)` checks booleans after numbers: array, string, number, boolean, set, map, object.
- Every method that answered with a `boolean` returns `BooleanExtensions`; `Pipeline.is(predicate)` too. The raw
  value is read with `get()`.

## Consequences

- A check goes on in the chain: `collection(user).is(isAdmin).choose('Admin', 'User').toXML('role')`.
- Breaking: code that used the result of `every`, `has`, `inRange`… as a `boolean` must call `.get()`. TypeScript
  reports most of it (`const ok: boolean = list.every(…)` does not compile).
- The trap: a wrapper is an object, so `if (list.every(isValid))` is always `true`. TypeScript does not report it
  unless `@typescript-eslint/no-unnecessary-condition` is on. README, RUADME, the docs and the JSDoc of `is` and
  `BooleanExtensions` describe it.
- `not()` negates a value; it is not a negation of a condition, which stays `unless` (decision of 2026-10-24).

## Alternatives considered

- Keep raw booleans: every check ends the chain and `is` would have to as well.
- Two methods, `is` for the chain and `test` for `if`: two names for one question; postponed until users ask.
- `Symbol.toPrimitive` on the wrapper: `==` works, but `if (wrapper)` and `===` do not change and TypeScript rejects
  `wrapper == true`.
