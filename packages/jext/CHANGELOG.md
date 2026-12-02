# @metapraxis/jext

## 0.1.0

### Minor Changes

- fb5b275: First public release under the `@metapraxis` npm scope. What it contains is listed below in "First public release".

### Patch Changes

- fb5b275: `dist/index.umd.js` works on its own in a `<script>` tag: http bundles `fast-xml-parser`, and `@metapraxis/jext` bundles both packages, instead of failing on a missing global or `require`.
- Updated dependencies [fb5b275]
- Updated dependencies [d556403]
- Updated dependencies [fb5b275]
  - @metapraxis/jext-http@0.1.0
  - @metapraxis/jext-collection@0.1.0

## First public release

- One package with everything: re-exports `collection` from `@metapraxis/jext-collection` and everything
  `@metapraxis/jext-http` exports.
- `dist/index.umd.js` contains both packages and gives the global `Jext` from one `<script>` tag.
