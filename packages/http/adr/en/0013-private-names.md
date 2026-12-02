# 0013. http: the build shortens private member names, the Size tests measure the built package

[Русская версия](../ru/0013-private-names.md)

- Status: accepted
- Date: 2026-12-02
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

After ADR 0012 the core was 3.93 KB min + gzip, 20 bytes under ofetch (3.95 KB). A minifier shortens variables but
never property names: `this.defaults`, `this.kit`, `this.target` stay in the published code, because any object
could have a property of that name. Most of the remaining bytes of the core are such names of `private` members. The
Size tests bundled the TypeScript sources with esbuild, not the files npm publishes, so they could not see any step
of the build.

## Decision

- The build shortens the names of `private` members. `tooling/PrivateNames.ts` reads the package with the TypeScript
  checker and keeps a `private` name only when no other property access, object key, interface member, destructured
  property or string literal in the package uses the same text; each kept name gets a one- or two-letter name that
  no property of the package uses. A plugin in `vite.config.ts` passes that one map to esbuild (`mangleProps` with
  `mangleCache`) for every chunk, so the core, the plugins and their shared chunks agree.
- Vite 8 ignores its `esbuild` option, so the shortening runs in `renderChunk`; terser still minifies after it, with
  class and function names kept.
- The Size tests measure the built package: `vite build --mode size` (the same files, no types) into a temporary
  folder, then esbuild and gzip as before. `tests/Feature/Dist/Dist.plugins.test.ts` runs the built package with every
  plugin against a local server.
- Code never reaches a private member by a string or a computed key, and never keys anything by
  `constructor.name`. `Hub` now stores decoders by their constructor: the built classes are anonymous, so by name two
  decoders of different plugins overwrote each other (a bug of the published 0012 build that the dist test found).

## Consequences

- The core is 3.84 KB, 110 bytes under ofetch; the core with every plugin is 7.04 KB. Public names (`get`, `extend`,
  `data`, `error`…) and the options users pass do not change.
- A private member read through a string would break the build silently; the rule is in `packages/http/AGENTS.md`
  and the dist test runs the built code.
- The Size tests take about two seconds longer: they build the package first.

## Alternatives considered

- Removing repeats inside modules (shared helpers for merging headers, building errors): measured +10 bytes. Gzip
  already compresses a repeat to a few bytes, and every helper class adds its own name and call sites. Rejected.
- Shorter error messages: they are what users read when something fails; rejected.
- Merging small classes into big ones: saves bytes at the cost of the architecture; rejected.
- `#private` fields, which minifiers shorten by themselves: forbidden in the repository (root `AGENTS.md`).
- Mangling every name that starts with `_` or a prefix: needs renaming the code and gives no checker guarantee.
