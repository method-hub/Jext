---
'@metapraxis/jext-collection': minor
---

`transform`, `up` and `chain` move to the shared `Pipeline`: callbacks get the value without a copy, typed read-only; `transform` keeps the type of the wrapper; `chain` takes 1 to 5 steps and returns the result of the last one.
