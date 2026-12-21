---
'@metapraxis/jext-http': minor
---

Move schema validation into the `schema` plugin (`@metapraxis/jext-http/schema`): the core shrinks from 3.95 KB to 3.73 KB min + gzip. Breaking: `.schema()` and the `schema` option need `http.extend({ use: [schema] })`; without the plugin TypeScript has no `.schema()` and a JavaScript caller gets `HttpError('No plugin adds "schema": …')`. `ValidationError` and the schema types stay in the core, and `all` and the UMD file include the plugin.
