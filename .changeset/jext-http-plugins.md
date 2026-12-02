---
'@metapraxis/jext': minor
---

The http plugins are exported from the aggregator too: `import { csv } from '@metapraxis/jext/csv'` (also `sse`, `progress`, `dedupe`, `xml`, `csv`, `ndjson`, `html`, `form`, `binary`, `all`). The UMD file contains every plugin: `Jext.http.extend({ use: Jext.all })`.
