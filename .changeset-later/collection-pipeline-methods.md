---
'@metapraxis/jext-collection': minor
---

Add `collection(true)` with `BooleanExtensions` (`and`, `or`, `xor`, `not`, `choose`) and the shared methods `pipe`, `fork`, `is`, `assert`, `catch`, `result`, `whenEmpty`, `whenNotEmpty`, `otherwise` and `validate` (Standard Schema), lazy Array chains with `lazy()`; wrappers support `JSON.stringify` and iteration. Breaking: checks (`every`, `some`, `includes`, `has`, `empty`, `same`, `equal`, `inRange`, `palindrome`, `toBoolean`) return a `BooleanExtensions` (read it with `get()`), and a callback that throws inside a chain fails the chain instead of throwing at once: the error is thrown by `get()` and the other raw-value methods, or handled by `catch` / `result()`.
