---
'@metapraxis/jext-collection': minor
---

Expand the Array wrapper and publish its standalone extensions. Array writes copy by default; `mutable()` copies the array once and lets the next writes change that copy, `immutable()` turns copying back on, and the array passed to `collection()` is never changed. `push`, `unshift`, `splice`, `after`, `before` and `except` take an array argument as one element, like the native methods. `chunk` is faster.
