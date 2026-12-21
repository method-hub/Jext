---
'@metapraxis/jext-http': minor
---

Hooks move into the hooks plugin: the `hooks` option needs `http.extend({ use: [hooks] })` from `@metapraxis/jext-http/hooks`; the core shrinks to 3.12 KB. The size budget of one plugin is now 2 KB.
