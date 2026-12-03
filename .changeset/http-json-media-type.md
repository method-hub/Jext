---
'@metapraxis/jext-http': patch
---

JSON is recognised by its whole media type: `application/jsonl` and `application/jsonlines` now go to the ndjson plugin (an array of values) or come as text, instead of failing as JSON.
