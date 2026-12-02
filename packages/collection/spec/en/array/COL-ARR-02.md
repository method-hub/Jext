# COL-ARR-02. Mutation modes

[Русская версия](../../ru/array/COL-ARR-02.md)

`MUST` · `done`

Array writes work on a shallow copy by default. `mutable()` opts into writing to the current array. `immutable()` restores copying for subsequent writes. Each switch returns an Array wrapper over the current array, with its own mode. Operations that compute a new array carry the mode forward. `push`, `unshift` and `splice` expand array arguments by one level and return the wrapper over the resulting array. `pop` and `shift` also return the resulting array wrapper. Copying methods such as `with` and `toSorted` produce an independent array in both modes.

`before` and `after` follow the same write mode. Their standalone forms always copy. Inputs typed as `readonly T[]` allow writes through a fresh result, such as `slice().mutable()`. `transform` receives the current array in mutable mode and a shallow copy by default. Branches of `up` receive independent shallow copies.

Proved by:

- [mutable-mode](../../../tests/Feature/Collection/Collection.array.mutable-mode.test.ts)
- [mutable-map](../../../tests/Feature/Collection/Collection.array.mutable-map.test.ts)
- [mutable-copy](../../../tests/Feature/Collection/Collection.array.mutable-copy.test.ts)
- [mutable-transform](../../../tests/Feature/Collection/Collection.array.mutable-transform.test.ts)
- [readonly](../../../tests/Feature/Collection/Collection.array.readonly.test.ts)
