# HTTP-NFR. Size, speed, platforms

[Русская версия](../ru/quality.md)

Requirements that are not one feature: how small and fast the package is and where it runs. The goal for every package:
`.github/docs/spec/en/README.md`.

## HTTP-NFR-01

`MUST` · `planned`

The core (`@metapraxis/jext-http` without plugins), minified and gzipped for the browser, is smaller than ofetch, ky and
axios, each checked by a Size test. Measured on 2026-12-02 with a Vite build: jext 27.8 KB (6.8 KB without
`fast-xml-parser`), axios 21.1 KB, ky 10.5 KB, ofetch 4.0 KB.

## HTTP-NFR-02

`MUST` · `planned`

Everything that not every app needs is a plugin in a subpath export of the same package (`/xml`, `/csv`, `/sse`,
`/ndjson`, `/progress`, `/dedupe`); a bundler keeps only what is imported. The UMD file contains everything.

## HTTP-NFR-03

`SHOULD` · `planned`

The work jext adds to one request (building it, the hooks, decoding) is measured against ky, ofetch and axios with a
mocked `fetch` and is not slower.

## HTTP-NFR-04

`MUST` · `done`

Every behaviour worth showing has a lesson that solves the same task with jext, `fetch`, `XMLHttpRequest`, axios, ky and
ofetch, and a test that checks all six give the same value.

Proved by:

- [Feature: Examples](../../tests/Feature/Examples/)

## HTTP-NFR-05

`MUST` · `done`

The package runs in the current Chromium, Firefox and WebKit (checked by browser tests) and in Node; `AbortSignal.any`
sets the floor: Chrome 116, Firefox 124, Safari 17.4, Node 20.3.

Proved by:

- [Browser: Http](../../tests/Browser/Http/)

## HTTP-NFR-06

`MUST` · `done`

The package is built as ESM, CommonJS, a self-contained UMD file and type declarations.
