---
'@metapraxis/jext-http': patch
---

The hooks plugin joins the hooks of a client once, at its first request, and does not await a hook that returns at once: running the hooks costs about half as much. A hook pushed into an array after the first request no longer runs; add hooks with `extend()`.
