# @metapraxis/jext

## 0.1.0

### Minor Changes

- fb5b275: First public release under the `@metapraxis` npm scope. What it contains is listed below in "First public release".
- 9be6d8d: Re-export the cache and schema plugins of http as `@metapraxis/jext/cache` and `@metapraxis/jext/schema`; the UMD file of the aggregator exports `cache` and `schema` too.
- be2e536: `@metapraxis/jext/decoder` re-exports `decoder()` of `@metapraxis/jext-http/decoder`, and the UMD file exports it too.
- b1112a3: The http plugins are exported from the aggregator too: `import { csv } from '@metapraxis/jext/csv'` (also `sse`, `progress`, `dedupe`, `xml`, `csv`, `ndjson`, `html`, `form`, `binary`, `all`). The UMD file contains every plugin: `Jext.http.extend({ use: Jext.all })`.

### Patch Changes

- fb5b275: `dist/index.umd.js` works on its own in a `<script>` tag: http bundles `fast-xml-parser`, and `@metapraxis/jext` bundles both packages, instead of failing on a missing global or `require`.
- Updated dependencies [a803135]
- Updated dependencies [0f549d4]
- Updated dependencies [69907b8]
- Updated dependencies [b9d6a5e]
- Updated dependencies [fb5b275]
- Updated dependencies [f266323]
- Updated dependencies [393efaa]
- Updated dependencies [d556403]
- Updated dependencies [f6b5db7]
- Updated dependencies [7c9c5e5]
- Updated dependencies [938d83b]
- Updated dependencies [2d31f2f]
- Updated dependencies [e1e080d]
- Updated dependencies [c35f861]
- Updated dependencies [0c7b17d]
- Updated dependencies [89e7f33]
- Updated dependencies [fb5b275]
  - @metapraxis/jext-collection@0.1.0
  - @metapraxis/jext-http@0.1.0

## First public release

- One package with everything: re-exports `collection` from `@metapraxis/jext-collection` and everything
  `@metapraxis/jext-http` exports.
- `dist/index.umd.js` contains both packages and gives the global `Jext` from one `<script>` tag.
