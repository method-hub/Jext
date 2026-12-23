# AGENTS.md — packages/storage

Read the root `AGENTS.md` first. This file adds what is specific to `@metapraxis/jext-storage`.

## Status

A proposal (issue [#159](https://github.com/method-hub/Jext/issues/159)): the public interfaces, the specification,
ADR 0001 and the architecture exist; no class is built yet and nothing is published. The package has no
`package.json`, build, tests or path alias yet: they come with the first implementation pull request, which adds
`@Storage/*` to the four places listed in the root `AGENTS.md` and the package to the JSDoc lists of
`eslint.config.cjs`.

## What is inside

`index.ts` declares `createStore()` and the ready stores `local` and `session`, and exports the types of
`src/Contract/`: `Area`, `Codec`, `StorageError`, `StorageErrorName`, `Written`, `Read`, `Key`, `KeyOptions`,
`StoreOptions`, `StoragePlugin`, `PluginOptions`, `Store`, `Declared`, `Free`. A store is synchronous and works over
one area (`local`, `session` or `memory`); `store.key(name, fallback, options?)` gives a typed handle. Nothing is thrown: `get()` falls back to the
default, `set()` returns `{ error }`, `read()` returns `{ data, error, stored }` (ADR 0001). Plugins (`ttl`, `schema`,
`version`, `codec`, `evict`, `lock`, `broadcast`) will be subpath exports `@metapraxis/jext-storage/<name>`, installed
with `store.extend()`.

Read `docs/en/README.md` before building a class (the planned classes, the diagrams, a read and a write step by step),
then `spec/en/README.md` (requirements `STORAGE-<AREA>-NN`) and `adr/en/`.

## Rules

- Never read `globalThis.localStorage` or `globalThis.sessionStorage` at import or outside `try`/`catch`: on
  Node.js 26 the getter throws, on Node.js 24 it is `undefined` (STORAGE-ACC-01). Tests use the memory area or a
  `Storage` built in the test file, never fake globals in feature tests.
- Recognise a quota error by `name`, never by a numeric code (STORAGE-VAL-04).
- Never call `Storage.clear()` (STORAGE-KEY-04).
- The core stays within 1024 B and a plugin within 512 B min+gzip (STORAGE-NFR-01, STORAGE-NFR-02): a feature not every
  app needs is a plugin.
- IndexedDB, cookies and the Cache API are not part of this package: they are asynchronous and go into a separate one.
