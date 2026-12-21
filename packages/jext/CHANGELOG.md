# @metapraxis/jext

## 0.1.0

### Minor Changes

- fb5b275: First public release under the `@metapraxis` npm scope. What it contains is listed below in "First public release".
- ad95cf1: Re-export the auth, queue, paginate and mock plugins of http as `@metapraxis/jext/auth`, `/queue`, `/paginate` and `/mock`; the UMD file of the aggregator exports them too.
- 9be6d8d: Re-export the cache and schema plugins of http as `@metapraxis/jext/cache` and `@metapraxis/jext/schema`; the UMD file of the aggregator exports `cache` and `schema` too.
- 88a72f7: New subpath `@metapraxis/jext/charset`: the charset plugin of `@metapraxis/jext-http`, for text in a charset other than UTF-8.
- be2e536: `@metapraxis/jext/decoder` re-exports `decoder()` of `@metapraxis/jext-http/decoder`, and the UMD file exports it too.
- b1112a3: The http plugins are exported from the aggregator too: `import { csv } from '@metapraxis/jext/csv'` (also `sse`, `progress`, `dedupe`, `xml`, `csv`, `ndjson`, `html`, `form`, `binary`, `all`). The UMD file contains every plugin: `Jext.http.extend({ use: Jext.all })`.
- f6db0f8: Re-export the retry and hooks plugins of http as `@metapraxis/jext/retry` and `@metapraxis/jext/hooks`; the UMD file of the aggregator exports `retry` and `hooks` too.
- 4ffb494: Re-export the same-origin plugin of http as `@metapraxis/jext/same-origin`; the UMD file of the aggregator exports `sameOrigin` too.

### Patch Changes

- fb5b275: `dist/index.umd.js` works on its own in a `<script>` tag: http bundles `fast-xml-parser`, and `@metapraxis/jext` bundles both packages, instead of failing on a missing global or `require`.
- Updated dependencies [a803135]
- Updated dependencies [0f549d4]
- Updated dependencies [69907b8]
- Updated dependencies [b9d6a5e]
- Updated dependencies [fb5b275]
- Updated dependencies [8d1faea]
- Updated dependencies [cc26e8a]
- Updated dependencies [f266323]
- Updated dependencies [8da7a00]
- Updated dependencies [393efaa]
- Updated dependencies [919944f]
- Updated dependencies [d556403]
- Updated dependencies [f6b5db7]
- Updated dependencies [7c9c5e5]
- Updated dependencies [1c8f4b8]
- Updated dependencies [9ecfe9b]
- Updated dependencies [d61339b]
- Updated dependencies [9ecfe9b]
- Updated dependencies [5b190b1]
- Updated dependencies [b3e34c8]
- Updated dependencies [519a33c]
- Updated dependencies [aebc319]
- Updated dependencies [938d83b]
- Updated dependencies [2d31f2f]
- Updated dependencies [e1e080d]
- Updated dependencies [aebc319]
- Updated dependencies [aebc319]
- Updated dependencies [057348f]
- Updated dependencies [0fd5006]
- Updated dependencies [c35f861]
- Updated dependencies [0c7b17d]
- Updated dependencies [f98d46a]
- Updated dependencies [89e7f33]
- Updated dependencies [601d766]
- Updated dependencies [b5e45e9]
- Updated dependencies [2888a71]
- Updated dependencies [c15780f]
- Updated dependencies [e0465e3]
- Updated dependencies [759b9f8]
- Updated dependencies [37bbbeb]
- Updated dependencies [fb5b275]
- Updated dependencies [2466365]
  - @metapraxis/jext-collection@0.1.0
  - @metapraxis/jext-http@0.1.0

## First public release

- One package with everything: re-exports `collection` from `@metapraxis/jext-collection` and everything
  `@metapraxis/jext-http` exports.
- `dist/index.umd.js` contains both packages and gives the global `Jext` from one `<script>` tag.
