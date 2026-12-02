# Specification of Jext

[Русская версия](../ru/README.md)

What every package of the repository must do, whatever it is about. Each package adds its own requirements in
`packages/<pkg>/spec/` ([http](../../../../packages/http/spec/en/README.md)). Levels, statuses and ids work as there:
`MUST` or `SHOULD`; `done` or `planned`; an id `JEXT-<AREA>-NN` never changes.

## JEXT-GOAL. The goal

Every package exists to beat the best-known libraries of its kind. Three things are checked:

### JEXT-GOAL-01

`MUST` · `done` for collection, `planned` for http

**Speed.** A new or changed hot method has a performance test against the competitors in
`packages/<pkg>/tests/Performance/` (collection: lodash, es-toolkit, remeda, ramda) and is no slower than them and no
slower than before; the numbers go into the pull request. Performance tests measure and never gate CI.

### JEXT-GOAL-02

`MUST` · `planned`

**Size.** A package, minified and gzipped for the browser the way an app bundles it, is the smallest of its kind. Size
tests in `packages/<pkg>/tests/Size/` build the package and each competitor and fail when the package is not smaller;
they gate CI. A feature that not every app needs is a plugin in a subpath export, so it costs nothing until it is
imported.

### JEXT-GOAL-03

`MUST` · `done`

**Developer experience.** The API takes less code and reads more clearly than the alternatives for the same task. It
is a principle for people and agents, not a number: the lessons show it next to the alternatives (for http: `fetch`,
`XMLHttpRequest`, axios, ky, ofetch).

### JEXT-GOAL-04

`MUST` · `done`

A trade-off between speed, size and the API is never made silently: it is a decision, recorded as an ADR with the
numbers.

## JEXT-CODE. Code

### JEXT-CODE-01

`MUST` · `done`

No runtime dependencies, unless an ADR allows one ([ADR 0004](../../adr/en/0004-no-runtime-dependencies.md)).

### JEXT-CODE-02

`MUST` · `planned`

Strict types: the packages compile with `strict: true`, and the types of the public API need no casts from the
caller. Today the repository compiles with `strict: false`.

### JEXT-CODE-03

`MUST` · `done`

Values are immutable: a method returns a new value or a new wrapper and never changes the one it was called on.

### JEXT-CODE-04

`MUST` · `done`

Every class, interface, type alias and method has JSDoc, and the public API has an `@example`; ESLint checks it
([ADR 0006](../../adr/en/0006-jsdoc-required.md)).

## JEXT-TEST. Tests

### JEXT-TEST-01

`MUST` · `done`

Every change comes with tests in the same pull request, of the right type (unit, integration, feature, browser,
performance, size), with negative cases next to the positive ones. Tests never reach the internet
([ADR 0005](../../adr/en/0005-test-taxonomy.md), [ADR 0010](../../adr/en/0010-all-tests-vitest.md)).

### JEXT-TEST-02

`MUST` · `planned`

Feature tests run a whole slice through the public API without mocks: for http, against a local `node:http`
server started by the test file ([ADR 0014](../../adr/en/0014-feature-tests-without-mocks.md)). The
`Feature/Bootstrap` tests of http still mock `fetch`.

## JEXT-PLAT. Platforms and builds

### JEXT-PLAT-01

`MUST` · `done`

Packages run in the current Chromium, Firefox and WebKit, checked by browser tests, and in Node 24 or newer.

### JEXT-PLAT-02

`MUST` · `done`

Each package is published as ESM, CommonJS, a self-contained UMD file and type declarations, only from CI, with
provenance ([ADR 0008](../../adr/en/0008-versioning-and-releases.md)).

## JEXT-DOC. Documentation

### JEXT-DOC-01

`MUST` · `done`

Human documents, ADRs and specifications exist in English and Russian with the same structure; English is canonical
for ADRs and specifications. The documentation site is built from them
([ADR 0007](../../adr/en/0007-docs-site.md), [ADR 0012](../../adr/en/0012-bilingual-adr-owner-and-agent.md)).
