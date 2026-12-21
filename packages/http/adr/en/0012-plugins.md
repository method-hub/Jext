# 0012. http: a core of JSON and text, everything else in plugins installed with `extend({ use })`

[Русская версия](../ru/0012-plugins.md)

- Status: accepted
- Date: 2026-12-02
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

The package must be smaller than ofetch, ky and axios ([HTTP-NFR-01](../../spec/en/quality/HTTP-NFR-01.md), repository
ADR 0016). The Size test measured the whole client at 6.73 KB min + gzip (27.6 KB with `fast-xml-parser`), ofetch at
3.95 KB: every app paid for thirteen decoders, Server-Sent Events, XHR progress and dedupe, whether it used them or
not. The code has nothing to throw away, so the only way down is to stop shipping what an app does not import.

## Decision

- The core, `@metapraxis/jext-http`, keeps the request object, `extend()`, `baseUrl`, headers, timeouts, retries,
  hooks, `.as()`, `.schema()`, the result `{ data, error }` and three decoders: `EmptyParser`, `JsonParser`,
  `TextParser`. `TextParser` also accepts XML, NDJSON and urlencoded, so without their plugin they come back as a
  string; images, PDF and octet-stream fall back to `ArrayBuffer`.
- Plugins live in subpath exports: `/sse`, `/progress`, `/dedupe`, `/xml`, `/csv`, `/ndjson`, `/html`, `/form`,
  `/binary`, and `/all` with every one of them. They are installed per client: `http.extend({ use: [csv, sse] })`
  returns a new client; installing a plugin twice installs it once.
- A plugin is an internal `Extension` (`src/Contract/Extension.ts`): decoders with a rank and their formats, and
  optionally a transport (progress), a sharing of requests (dedupe) or a stream opener (sse). `Kit`
  (`src/Root/Kit.ts`) builds the chain and `Picker` of a client from the core and its plugins, sorted by rank; the
  ranks keep the order of ADR 0002, so a plugin lands in the same place whatever the order of `use`.
- Users see the opaque type `Plugin<F>`. The client type carries its features: `Http<F>`, `HttpRequest<T, E, F>`.
  `extend()` adds the features of `use`, so `http.sse()`, `.as('csv')`, `.onUploadProgress()`, `.onDownloadProgress()`
  and `.dedupe()` exist in the types only once their plugin is installed.
- Without the plugin a JavaScript call gets an error that names what to install, not `undefined is not a function`:
  `HttpError('No plugin adds "<feature>": install it with http.extend({ use: [plugin] })')`, returned in
  `{ data, error }` before anything is sent, or thrown by `sse()`, which returns a stream, not a result.
- `fast-xml-parser` becomes an optional peer dependency used only by the xml plugin. The UMD file is built from
  `umd.ts` and contains the core and every plugin, `fast-xml-parser` included, as `JextHttp.<plugin>`.

## Consequences

- The core is 3.93 KB, smaller than ofetch (3.95 KB), ky (10.69 KB) and axios (21.71 KB); the core with every plugin
  is 7.23 KB without `fast-xml-parser`. The Size tests check the core against all three and the full set against ky
  and axios; each plugin's cost is logged.
- Breaking change for users of `0.x` (a `minor` bump): code that relied on XML, CSV, HTML, NDJSON, forms, files,
  `http.sse()`, progress or dedupe adds the plugin to its client; an app that parses XML installs `fast-xml-parser`.
  TypeScript points at every place that needs it.
- A new parser goes into a plugin unless every app needs it. A plugin's method or option must be typed through the
  features of the client and must give the missing-plugin error at runtime.
- Tests and lessons import plugins by their public path, `@metapraxis/jext-http/<name>`, mapped to
  `plugins/<name>.ts` in `tsconfig.json` and `vitest.config.ts`. The aggregator `@metapraxis/jext` re-exports the
  plugin subpaths in a separate change.

## Alternatives considered

- Keep everything in the core and only minify better: private-name mangling saves about 0.3 KB, still above ofetch.
- A core of text only, JSON as a plugin: almost every API speaks JSON, so every app would install it; rejected.
- Plugins as global registration (`http.use(csv)`): mutates the shared `http`, breaks ADR 0007 and leaves the types
  unable to follow what is installed.
- Separate npm packages per plugin: more to publish and version for no gain over subpath exports.
- Throwing `TypeError` from a missing method (no runtime stub): about 100 bytes smaller, but leaves JavaScript users
  with `undefined is not a function`.
