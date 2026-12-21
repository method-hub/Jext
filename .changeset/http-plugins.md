---
'@metapraxis/jext-http': minor
---

The core is 3.9 KB min + gzip, smaller than ofetch, ky and axios: it reads JSON and text, and the other formats, `http.sse()`, progress and dedupe are plugins from subpath exports (`@metapraxis/jext-http/csv`, `/xml`, `/html`, `/ndjson`, `/form`, `/binary`, `/sse`, `/progress`, `/dedupe`, `/all`), installed with `http.extend({ use: [csv, sse] })`; the types of a client follow its plugins. Breaking: add the plugin a feature needs, and install `fast-xml-parser` (now an optional peer dependency) for the xml plugin. Without its plugin a feature gives `HttpError('No plugin adds "<feature>": …')`.
