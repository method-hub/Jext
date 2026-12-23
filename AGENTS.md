# AGENTS.md

Single source of truth for AI agents working on Jext. `CLAUDE.md` and `GEMINI.md` only import this file, and
Cursor reads it natively. Edit instructions here, not in the pointer files. Package specifics live in
`packages/<pkg>/AGENTS.md`.

## Project

Jext is a TypeScript monorepo of strictly typed utilities, data structures and extensions for web development,
with no runtime dependencies unless an ADR allows one.

| Package               | Status     | What it is                                                                                     |
| --------------------- | ---------- | ---------------------------------------------------------------------------------------------- |
| `packages/collection` | active     | `collection(value)` wraps a value into a typed chainable object (Array, String, Number, Object, Set, Map) |
| `packages/http`       | active     | HTTP client: `http.send(url)` fetches and parses the response by Content-Type                   |
| `packages/jext`       | active     | Aggregator: `index.ts` re-exports `collection` and everything `http` exports; `plugins/` re-exports the http plugins as `@metapraxis/jext/<name>` |
| `packages/storage`    | proposal   | Typed `localStorage`/`sessionStorage` handles that never throw (issue #159): interfaces, spec, ADR and docs; no implementation yet |
| `website`             | tooling    | Documentation site (VitePress + TypeDoc) built from the packages; not published to npm         |

Published to npm as `@metapraxis/jext-collection`, `@metapraxis/jext-http` and `@metapraxis/jext` (ADR 0008). For now only
`@metapraxis/jext-http` is released; the other two are `"private": true` and ignored by changesets, and their changesets wait
in `.changeset-later/` (RELEASING.md).

## Goal

Every package exists to beat the best-known libraries of its kind on speed, on size and on developer experience.
Speed and size are measured by tests; developer experience is a principle. Write code that is fast, small and elegant
at once, and prove it:

- **Speed** (Performance tests): a new or changed hot method gets a performance test against the competitors in
  `packages/<pkg>/tests/Performance` (collection: lodash, es-toolkit, remeda, ramda; http: ky, ofetch, axios, fetch).
  It must be no slower than before and no slower than them; put the numbers in the pull request. In collection
  every method with an analogue races them (collection ADR 0010): the function against their functions, the wrapper
  against their wrappers and pipes, a write on the mutable wrapper; the test fails locally below 0.9 of the best.
- **Size** (Size tests, ADR 0016, ADR 0018): the package, bundled for the browser, minified and gzipped, must stay
  within the budget its specification sets (http, HTTP-NFR-01: the core 4096 B, a plugin 2048 B, everything 12288 B),
  or, without a budget, be smaller than its competitors. The competitors are logged next to it either way.
  `packages/<pkg>/tests/Size` checks it and fails CI; put the numbers in the pull request. A feature not every app
  needs goes into a plugin in a subpath export, not into the core.
- **Developer experience** (a principle, not measured): the API must take less code and read more clearly than the
  alternatives for the same task. For http the lessons in `examples/` show it next to fetch, XMLHttpRequest, axios,
  ky and ofetch; a new behaviour worth showing gets a lesson.
- Do not trade one for another silently: elegance that costs speed or size, or speed that costs a clear API, is a
  decision and gets an ADR with the numbers.

Human-facing docs are bilingual: `.github/docs/en/` and `.github/docs/ru/`. Start with
`.github/docs/en/ARCHITECTURE.md` for how the monorepo, aliases, tests and builds fit together.

## Work scope

ADR: `.github/docs/adr/en/0015-work-scopes.md`. Every task works inside one scope, and CI checks it.

- The scope of a task is the scope of its pull request title: `feat(http): …` → `http` (the scopes of
  `commitlint.config.cjs`). Pick it before the first change and read its entry in `scopes.yaml`.
- Change freely what the scope `owns`. In `may` (shared docs, root tests, changesets…) change only what the task
  needs. Never touch `never` or any file the scope does not list, not even "while you are here".
- A file in `ask` (root `package.json`, lock file, shared configs, workflows) needs the person's agreement and a line
  `Scope-exception: <path> <why>` in the pull request description.
- Blocked by a file outside the scope: stop and tell the person what has to change there and why. They choose a
  separate pull request in that file's scope, merged first (then take `main` and go on), or a wider scope for this
  one (`main` is the whole repository). Never widen the scope or open a pull request in another area on your own.
- Before you push, run `npm run scope:check -- <scope>`; the workflow `scope.yml` runs the same check on the pull
  request.

## Commands

Run everything from the repository root. Node >= 24 (CI runs 24 and 26), npm >= 10.

| Command                     | What it does                                                                |
| --------------------------- | --------------------------------------------------------------------------- |
| `npm ci`                    | Install all workspaces                                                      |
| `npm run lint` / `lint:fix` | ESLint 9 (flat config `eslint.config.cjs`) over `packages/`                  |
| `npm run prettier` / `:fix` | Prettier check / write over `packages/**/*.ts`                              |
| `npm run tests:unit`        | Unit tests from `packages/*/tests/Unit`                                     |
| `npm run tests:integration` | Integration tests from `packages/*/tests/Integration`                       |
| `npm run tests:feature`     | Feature tests from `tests/Feature` and `packages/*/tests/Feature`           |
| `npm run tests:browser`     | Builds the packages, then Vitest in Chromium, Firefox, WebKit (`-- --project chromium` for one) |
| `npm run tests:performance` | Timing tests from `packages/*/tests/Performance` (not part of `tests`)      |
| `npm run tests:size`        | Size tests from `packages/*/tests/Size`: package vs competitors, min + gzip (`tests:size:http` for one) |
| `npm run tests:scenario`    | Scenario tests from `packages/*/tests/Scenario` in Node (not part of `tests`; CI runs them only on the way to `release`) |
| `npm run tests:scenario:browser` | Builds the packages, then the browser scenarios (`Scenario/Browser`) in Chromium, Firefox, WebKit |
| `npm run tests`             | unit + integration + feature + size + browser in parallel                   |
| `npm run tests:guardian`    | unit + integration + feature (what the pre-push hook runs)                  |
| `npm test -w @metapraxis/jext-<pkg>`   | One package's unit + integration + feature tests                            |
| `npm run tests:http`        | The same for http from the root (`tests:collection` for collection)         |
| `npm run typecheck`         | `tsc --noEmit` over `packages/`: sources, tests, lessons, configs           |
| `npm run build` in a pkg    | `vite build` (`dist/index.mjs`, `index.cjs`, `types/`) + `vite build --mode umd` (`index.umd.js`, self-contained) |
| `npm run packages:build`    | Builds http, collection, then jext (the aggregator's types need theirs)     |
| `npm run pack:dry` / `publish:dry` | Builds and shows what npm would pack / publish; nothing is written  |
| `npm run changeset`         | Adds a release note to `.changeset/` (which packages, patch/minor/major)    |
| `npm run release:status`    | Lists pending changesets and the bumps they make                            |
| `npm run release`           | Build + `changeset publish`: **CI only** (`release.yml`), never run it locally |
| `npm run examples:serve -w @metapraxis/jext-http` | The lesson server of `packages/http/examples` on `localhost:4000`      |
| `npm run scope:check -- <scope>` | Checks that the files changed since `origin/main` belong to the scope (`scopes.yaml`) |
| `npm run docs:check`        | Checks every site package has README, RUADME, en/ru docs and ADRs, ADR index |
| `npm run docs:build`        | check + TypeDoc reference + collect + VitePress build into `website/.vitepress/dist` |
| `npm run docs:dev`          | The same site with hot reload on `localhost:5173` for writing docs          |
| `npm run docs:preview`      | Serves the last `docs:build` on `localhost:4173`, exactly as it will be published |

Known problems in the code, do not "fix" the tooling to hide them: `.github/docs/en/ARCHITECTURE.md#known-problems`.

## Where things go

| What                                  | Where                                                              |
| ------------------------------------- | ------------------------------------------------------------------ |
| Source code                           | `packages/<pkg>/src`                                               |
| Unit tests (one module in isolation)  | `packages/<pkg>/tests/Unit` only, never in the root                |
| Integration tests (external systems)  | `packages/<pkg>/tests/Integration`, fixtures in `__fixtures__/`    |
| Feature tests, package level          | `packages/<pkg>/tests/Feature`: the public API end to end, no mocks |
| Feature tests, system level           | `tests/Feature`: packages together (http response → collection)    |
| Browser tests (Vitest + Playwright)   | `tests/Browser` and `packages/<pkg>/tests/Browser`                 |
| Performance tests                     | `packages/<pkg>/tests/Performance/*.perf.test.ts`                  |
| Size tests                            | `packages/<pkg>/tests/Size/<Subject>/*.size.test.ts`               |
| Scenario tests (real faults)          | `packages/<pkg>/tests/Scenario/<Group>/<Scenario>/<Scenario>.<invariant>.test.ts` |
| Shared test environment               | `tests/support` (jsdom with fetch, the browser test server; no test helpers) |
| Package readme (English / Russian)    | `packages/<pkg>/README.md` / `packages/<pkg>/RUADME.md` (the name is deliberate, never rename it) |
| Package architecture, diagrams        | `packages/<pkg>/docs/{en,ru}/`: `README.md` (overview, list of chapters) + one file per chapter |
| Package decisions (ADR)               | `packages/<pkg>/adr/{en,ru}/NNNN-title.md` (same file name in both) |
| Package specification (requirements)  | `packages/<pkg>/spec/{en,ru}/<area>/<PKG>-<AREA>-NN.md`, indexes in `README.md` |
| Lessons (one task, six tools)         | `packages/<pkg>/examples/NN.<subject>.<case>/{jext,fetch,xhr,axios,ky,ofetch}.ts`, `en.md`, `ru.md` |
| Lesson index, server, fixtures        | `packages/<pkg>/examples/{README.md,RUADME.md,server.ts}`, `examples/__fixtures__/` (not the test fixtures) |
| Lesson tests                          | `packages/<pkg>/tests/Feature/Examples/Examples.<subject>.<case>.test.ts` |
| Repository docs                       | `.github/docs/{en,ru}/`                                            |
| Contributing preview (GitHub tab)     | `CONTRIBUTING.md` in the root; full guides in `.github/docs/{en,ru}/CONTRIBUTING.md` |
| Repository decisions (ADR)            | `.github/docs/adr/{en,ru}/NNNN-title.md` (same file name in both)  |
| Requirements for every package        | `.github/docs/spec/{en,ru}/README.md`                              |
| Changelog                             | `packages/<pkg>/CHANGELOG.md`, written by changesets on release    |
| Release notes for the next release    | `.changeset/*.md` (`npm run changeset`)                            |
| CI/CD workflows, release process      | `.github/workflows/`, `.github/docs/{en,ru}/RELEASING.md`          |
| Work scopes, the check of them        | `scopes.yaml`, `.github/scripts/check-scope.mjs`                   |
| Skills for using the Jext libraries   | `skills/<pkg>/<name>/SKILL.md` (`skills/http/jext-http-retry/`), English only; not instructions for this repo |
| Cursor rules                          | `.cursor/rules/*.mdc`                                              |
| Documentation site (config, scripts)  | `website/`; pages are generated into `website/.content/`, never edit or commit them |

## Code conventions

- Import across a package through aliases: `@Collection/*`, `@Http/*`. They are defined in `tsconfig.json`
  (types), `vitest.config.ts` (every test type; `vitest.browser.config.ts` imports it), `packages/<pkg>/vite.config.ts`
  (its build) and `packages/jext/vite.config.ts` (the UMD file of the aggregator bundles every package from source).
  A new alias goes into all four.
- 4-space indent, single quotes, 120 columns (`.editorconfig`, `.prettierrc.cjs`). Config files use 2 spaces.
- JSDoc on every class, interface, type alias and method, public or internal: `@summary`, `@description` when
  useful, `@param` for each parameter, `@returns` unless it returns `void`, `@throws` for a deliberate throw. An
  interface property gets a one-line `/** … */`. No types in braces: the TypeScript signature is the type, and
  `.d.ts` carries it to JavaScript users too. A member that implements a documented interface member may use
  `/** @inheritDoc */` instead.
- The order of tags: `@summary`, `@description`, `@template`, `@param`, `@returns`, `@throws`, `@deprecated`,
  `@since`, `@example`, `@see` (ESLint `jsdoc/sort-tags`). `@example` shows the result in a comment
  (`chunk([1, 2, 3], 2); // [[1, 2], [3]]`). A function or method with its own tests ends with
  `@see tests/<Type>/<…>/<subject>`: the folder of its tests, a plain path from the package root (not `{@link}`:
  editors resolve it badly). `npm run docs:check` fails when that folder does not exist.
- Public API means everything exported from `packages/<pkg>/index.ts`, plus the methods of the interfaces it
  returns (for http: `http`, `Http`, `HttpError`, `ValidationError`, `HttpRequest`, `BodyRequest`,
  `StreamRequest`). Public API also needs `@example`: a short call of 1–5 lines that would compile. Internal
  classes (`Picker`, `Delivery`, parsers…) do not.
- `@deprecated <replacement>` before a public method is removed; `@since <version>` on public methods added after
  1.0.0.
- Changing a public method means updating its JSDoc and every example that uses it, in the same commit, including
  the lessons in `examples/` (variants and both texts), and the agent skill that describes it
  (`skills/<pkg>/`). A new behaviour worth showing gets a new lesson with all six
  variants.
- `eslint-plugin-jsdoc` checks all of this in `eslint.config.cjs` (`jsdoc/require-example` only on the public API
  files listed there). It covers `packages/http` and `packages/collection` (for collection every ladder class is public
  API). A new public API file goes into that list.
- Values are immutable: methods copy (`[...this.value]`) and return a new wrapper, never mutate.
- One class per file, default export, file named after the class.
- `packages/` holds TypeScript only (`allowJs` is off, ESLint rejects `.js`/`.mjs`/`.cjs` there). Configs and
  scripts outside `packages/` may stay JavaScript.
- Every class member has an explicit `public`, `protected` or `private` (ESLint
  `explicit-member-accessibility`; constructors have none). No `#private` fields. Keep `readonly` on fields that
  never change.
- No runtime dependencies. `fast-xml-parser` in http is the only exception (ADR 0004).
- Do not change public method names or return types without an ADR.

Before touching a package, read in this order: its `AGENTS.md`; `spec/en/` (what it must do: the requirements of the
area you change); `docs/en/README.md` and the chapter you change (how it is built); `adr/en/` (why, when you change a decision);
`README.md` and `examples/` (how people use it).

## Code style

ESLint (`@stylistic/padding-line-between-statements`) and Prettier format the lines; `npm run lint:fix` and the
pre-commit hook fix them. What a linter cannot see is up to you.

- A blank line before and after every block statement (`if`, `for`, `while`, `switch`, `try`) and before `return`,
  unless it is the first or the last line of its block; a blank line after a group of `const`/`let`. ESLint.
- A function reads in steps: prepare the values, compute, return. Steps are separated by a blank line; lines that
  belong to one step stay together.
- A long condition or a long expression in `return` is split into named constants that say what each part means.
  When a part is expensive and the answer may already be known, return early instead of computing it.

Bad: one block, one `return` that does everything.

```ts
function sameProperties(left: object, right: object): boolean {
    const keys = Reflect.ownKeys(left).filter((key) => Object.hasOwn(left, key));
    const other = Reflect.ownKeys(right).filter((key) => Object.hasOwn(right, key));
    return keys.length === other.length && keys.every((key) => Object.hasOwn(right, key) && compare(left, right, key));
}
```

Good: prepare, return early when the cheap check already answers, then the named result.

```ts
function sameProperties(left: object, right: object): boolean {
    const keys = Reflect.ownKeys(left).filter((key) => Object.hasOwn(left, key));
    const otherKeys = Reflect.ownKeys(right).filter((key) => Object.hasOwn(right, key));

    if (keys.length !== otherKeys.length) {
        return false;
    }

    const sameValues = keys.every((key) => Object.hasOwn(right, key) && compare(left, right, key));

    return sameValues;
}
```

## Tests

**Before writing a test, read the reference tests in `.github/docs/en/TESTING.md`** (one per test type, with what
to copy from each) and write yours the same way.

Types (ADR 0005, ADR 0014, ADR 0016, ADR 0019): **unit** checks one function or class with everything else stubbed. **Integration**
checks a module against something outside the code: for http, real requests to a local `node:http` server started in
the test file, which serves `__fixtures__`. Tests never reach the internet. **Feature** runs a whole slice through the
public API, from the call to the result, **without mocks** (no `vi.spyOn`, `vi.mock` or fake globals): for http,
`http` against a local `node:http` server started in the file (the lessons through `useApi()` of `examples/api`); in
the root, several packages together. **Browser** checks what only a real browser
shows (XHR upload progress, streams, the UMD file in a `<script>` tag), in Chromium, Firefox and WebKit.
**Performance** measures and logs timings; it fails locally when jext is slower (collection ADR 0010) and never
gates CI. **Size** (ADR 0016, ADR 0018) bundles the package and each competitor with esbuild for the browser
(minified, gzip level 9) and fails, CI included, when the package is over its budget (or, without one, not smaller).
**Scenario** (ADR 0019) puts the public API under the faults of a real app at once (a cut stream, a killed process, a
thousand callers, a hostile payload) against a local server, a child process or a real browser; it checks Jext only,
never a competitor, and runs only on a pull request into `release` and a push to it (`scenario.yml`).

- **Every change comes with tests in the same commit.** New behaviour gets new test files. An existing test is
  rewritten only when the API it covers changes or is modified; otherwise it stays as it is and new tests go next
  to it.
- Granular layout: a folder per subject, a file per scenario, one `it` per file:
  `tests/<Type>/<Subject>/<Subject>.<method>.<case>.test.ts` (`Unit/Parsers/JsonParser/JsonParser.parse.accept.test.ts`,
  `Feature/Http/Http.csv.test.ts`, `Integration/Http/Http.send.connection-dropped.test.ts`). `it.each`
  is fine for one scenario over several inputs.
- **A dot in a test file name means a scope.** Every segment between dots is one level, from the widest to the
  narrowest: subject, method, then each narrower case. A hyphen only joins the words of one segment.
  `Http.attachment.csv.test.ts` is subject `Http` › scope `attachment` › case `csv`, next to
  `Http.attachment.json.test.ts`; `Http.send.error.body.undecodable.test.ts` is `Http` › `send` › `error` ›
  `body` › `undecodable`. So `Http.attachment-csv` is wrong: `csv` is a narrower scope of `attachment`, not
  part of its name. `Http.send.connection-dropped` is right: one case named with two words. A lesson test is named
  after its folder without the number: `examples/20.error.not-found` → `Examples.error.not-found.test.ts`, one
  `it.each` over the six variants. Vitest only picks up names that end with `.test.ts`; performance
  tests end with `.perf.test.ts`, size tests with `.size.test.ts`.
- A scenario test lives in `tests/Scenario/<Group>/<Scenario>/<Scenario>.<invariant>.test.ts` (a group is a kind of
  fault: Integrity, Load, Network, Security, Formats, Streams, Lifecycle, Client, Browser) and starts with a header
  comment: `Scenario <id> · <Name> · invariant: <invariant>`, then `What happens:`, `What must hold:`, `Why:` and
  `Covers:` (the requirements and plugins). A bug a scenario finds is fixed in its own pull request with its unit or
  feature test; a scenario never lands red. Copy the reference in `.github/docs/en/TESTING.md`.
- Names read as a sentence: `describe('<Subject>.<method> should <result>')` and `it('when <condition>')`, so the
  report says "JsonParser.parse should accept the response › when Content-Type is application/json". The expected
  result goes into `describe`, the condition into `it`.
- Every subject gets negative cases next to the positive ones: rejected input, thrown or rejected errors, a broken
  stream or connection, an empty value, a callback that must not run. Errors from another realm (fetch, jsdom) are
  checked by name: `rejects.toHaveProperty('name', 'SyntaxError')`, not `toThrow(SyntaxError)`.
- Inside `describe` the order is the order of execution: the declarations (`let server: Server;`), then
  `beforeAll`, then `beforeEach`, then the `it`, then `afterEach`, then `afterAll`. Read from the top, the file
  says what happens: given (the `describe` and its hooks), when (the `it`), then (the expectations).
- Arrange-Act-Assert inside `it`: setup, a blank line, the one call under test, a blank line, the expectations.
  The Act is one line. A request of http is lazy, so building it is setup and awaiting it is the Act:
  `const request = http.get<User[]>(url).retry(1);`, a blank line, `const { data } = await request;`. The same for a
  stream: `const events = http.sse(url).json();`, then the `for await (const event of events)` loop. A bare
  `await http.get(url)` or `http.send(url)` is already one call and stays one line.
  `expect(actual).toEqual(expected)`, never the other way round.
- Every test file is self-contained: no shared helpers or test modules. Build real objects (`new Response(...)`,
  `new FormData()`) in the file. Because a file holds one scenario, its setup may live in `beforeEach`: mock
  `fetch` there with `vi.spyOn(globalThis, 'fetch')` and restore it in `afterEach(() => vi.restoreAllMocks())`.
  Integration files start their `node:http` server in `beforeAll` and close it in `afterAll`.
- Every test type runs on Vitest (ADR 0010): import `describe`, `it`, `expect`, `vi` (and `type Mock`,
  `type MockInstance`) from `'vitest'`; there are no globals.
- Tests run in plain Node. A file that needs the DOM or XHR (`DOMParser`, `XMLHttpRequest`, the lessons) starts with
  `// @vitest-environment jsdom-with-fetch` and a blank line: jsdom with the Fetch API of Node
  (`tests/support/jsdom-with-fetch.ts`). Do not add it to a file that runs without it: jsdom makes a file
  several times slower.
- A browser cannot start a server, so browser tests send requests to `/__test/echo` on the same origin
  (`tests/support/browser-server.ts`: it answers with `{ method, path, headers, received }`, or with `?status=`,
  `?type=`, `?body=`). Write a browser test only for what jsdom cannot show; everything else stays a Node test.
- Declare types explicitly wherever the API takes a generic: `http.send<{ id: number }>(url)`,
  `new JsonParser<{ id: number }>()`, `new Root<string>()`.
- Import code through `@Collection/*` / `@Http/*`, like the source does.

## Documentation

- Human docs exist in English and Russian (`en/`, `ru/`) with the same sections in the same order; each file
  links to the other language at the top. Change both in the same commit. ADRs are bilingual too (see Decisions).
  Agent files (`AGENTS.md`, `packages/<pkg>/AGENTS.md`, `.cursor/rules/`) are English only.
- Diagrams are Mermaid code blocks with class and method names exactly as in code, identical in both languages.
- The documentation site is built from these files, so the source is the only place to edit: `README.md` and
  generated JSDoc become `/api/<pkg>/`, `RUADME.md` becomes `/ru/api/<pkg>/`, `docs/{en,ru}/` (one page per chapter) and
  `adr/` become `/dev/<pkg>/`, `.github/docs/` becomes the home page and `/dev/repo/`. Link between docs with
  relative paths to files (`../adr/en/README.md`; a Russian document links to `adr/ru/`); the site turns them into
  routes and fails the build on a dead one.
  The API reference exists in English only. How it works: `.github/docs/en/ARCHITECTURE.md#documentation-site`.
- A package appears on the site when it is listed in `website/site.config.mjs` and has `index.ts`, `README.md`,
  `RUADME.md`, `docs/{en,ru}/README.md`, `adr/{en,ru}/README.md` and `spec/{en,ru}/README.md`.
  `packages/collection` is not on the site yet.
- Lessons (`packages/<pkg>/examples/`) become `/api/<pkg>/guide/`: the line `<!-- @variants -->` of `en.md` /
  `ru.md` turns into six tabs. Every variant returns the same value, checked by the lesson's feature test; a claim
  about another tool in a lesson text must be checked against its documentation or source. How lessons work:
  `packages/http/docs/en/lessons.md`.
- After a change to code or docs, `npm run docs:build` must pass: TypeDoc fails on an exported type that is not
  exported from `index.ts`, on a broken `{@link}` and on a public member without a comment.
- **If you change an architectural concept** (class hierarchy, the parser chain, how packages fit together,
  aliases, test layout, build), update the matching architecture docs in the same change, in both languages:
  `.github/docs/{en,ru}/ARCHITECTURE.md` for the repository, the chapter in `packages/<pkg>/docs/{en,ru}/` for a
  package (a new subject gets a new chapter and a line in the list of `docs/{en,ru}/README.md`).

- Agent skills (`skills/<pkg>/<name>/SKILL.md`) teach agents to use a package in an app: English only, the folder
  name equals `name` in the front matter, a skill name is the import path (`jext-http-retry` →
  `@metapraxis/jext-http/retry`). A new plugin gets its skill and a row in `.github/docs/{en,ru}/SKILLS.md` in the
  same pull request; a change to its public API updates the skill. `.claude-plugin/marketplace.json` lists the
  folders for Claude Code; how users install them: `.github/docs/en/SKILLS.md`.

## Specifications

ADR: `.github/docs/adr/en/0013-specifications.md`. A specification says what a package must do; the README says how to
use it, `ARCHITECTURE.md` how it is built, an ADR why.

- Requirements for every package: `.github/docs/spec/{en,ru}/README.md` (the goal: speed, size, DX). A package:
  `packages/<pkg>/spec/{en,ru}/`. Each area is a folder (`formats/`) whose `README.md` lists its requirements; each
  requirement is a file named by its id (`formats/HTTP-FMT-03.md`); the top `README.md` lists the areas with their
  counts. English is canonical; write and edit both languages in the same commit, like ADRs.
- A requirement file starts with `# <PKG>-<AREA>-NN. <short title>`, then `` `MUST` · `done` `` (level `MUST` or `SHOULD`; status
  `done` or `planned`, in Russian `сделано` / `в плане`), the requirement, and for `done` a list "Proved by" of the
  test files or folders and lessons that prove it. An id never changes and is never reused; a dropped requirement
  stays with the status `removed` (`удалено`).
- New behaviour starts as a requirement: add it (`planned`) before or with the code, and make it `done` with links to
  its tests in the same pull request. Keep the indexes in step: the row of the area index (title, level, status) and
  the counts of the top index; `npm run docs:check` fails when they differ from the files.
- A change that breaks a `done` requirement is a decision: write an ADR and change the requirement in the same pull
  request. Before changing a package, read its specification: do not break a `done` requirement silently.
- `packages/collection` has no specification yet: it comes with its redesign.

## Decisions (ADR)

- Write an ADR only for a decision that changes the architecture or how the project is used: structure or
  patterns, package boundaries, public API or return types, a new dependency, a choice between real
  alternatives. Never for bug fixes, renames, refactors inside a module, lint fixes, new tests or doc edits.
- A decision that affects more than one package, the tooling or the process goes to `.github/docs/adr/`;
  anything else to `packages/<pkg>/adr/` (create the folder with its first ADR). Numbering starts at `0001` in
  each place.
- Every ADR folder has `en/` and `ru/` with the same file names (ADR 0012). Write the record and its line in the
  index (`README.md`) in both languages in the same commit, and when you look for a decision or change a status,
  search and edit both folders. English is canonical: if the two disagree, fix the Russian text. A Russian document
  links to `adr/ru/`, an English one to `adr/en/`. `npm run docs:check` fails on a record without its pair.
- Copy `.github/docs/adr/en/0000-template.md` (and `ru/0000-template.md`), keep it to one page, add the ADR to the
  index of its folder. Accepted ADRs are not edited: a new ADR supersedes the old one, which gets `Superseded by …`.
  Only the status line, the `Owner` and `Agent` lines and the language link may change in an accepted record.
- The header of every record has `Status`, `Date`, `Owner` and `Agent`:
  - `Owner:` the GitHub nick and email of the person who took the decision and answers for it, in backticks:
    `DenisLopatin <www.denis-lopatin@yandex.ru>`. It is the person who told you to go ahead; ask them if you do not
    know their nick or email. Never put an agent or yourself there.
  - `Agent:` the AI model that proposed and wrote the record, as exactly as you know it: the model name and version
    and the tool in brackets, or only the product, e.g. `Claude (Claude Code)`, if your harness forbids writing your
    model id; `none` when a person wrote it alone. Records written before ADR 0012 say `Gemini`.
  - In the Russian file the labels are `Статус`, `Дата`, `Ответственный`, `Агент`.

## Branches and pull requests

ADR: `.github/docs/adr/en/0020-main-and-release-branches.md`; the steps: `.github/docs/en/RELEASING.md`.

- `main` is the default branch and collects all work. `release` holds only released code: it receives only the pull
  request `main` → `release` and the release pull request, and pushing to it opens the release pull request, publishes
  to npm and deploys the site. Nothing about a release happens on `main`.
- Start every task on a fresh short-lived branch from the latest `main` (`git fetch origin main`), named
  `<type>/<scope>-<task>` (`feat/http-retry-jitter`, `docs/repo-skills-readme`), unless your harness names the branch.
  Open the pull request against `main`, never against `release`, and write its title as a Conventional Commit: it is
  squash-merged and the title becomes the commit, and its scope is the work scope that CI checks (see Work scope).
- Never push to `main` or `release` directly, never open or merge the pull request `main` → `release` and never merge
  the release pull request "chore(main): release packages" or the pull request `release` → `main`: releasing is the
  maintainer's call.
- Fill the pull request template, including the agent section: which agent wrote the change.
- Write everything on GitHub in English, whatever language the person speaks to you: issues, pull request titles
  and descriptions, commit messages, review comments and every reply in a thread. Only the Russian documents
  (`ru/`, `RUADME.md`) are written in Russian.
- A new module starts as a proposal, never as code (`.github/docs/en/CONTRIBUTING.md#-proposing-a-new-module`): one deep
  research report on the API (the research mode of a model, with sources; up to three when the discussion hits a
  dispute, each fed the earlier reports and the issue discussion), attached to the issue and the pull request and never
  committed; an issue from the "Module proposal" template, then, once the maintainer accepts it, a pull request with
  `AGENTS.md`, README/RUADME, `spec/` (all `planned`), `adr/0001`, `docs/README.md` and the public interfaces in
  `index.ts` and `src/` with JSDoc and no implementation. Its scope goes into `commitlint.config.cjs` and `scopes.yaml`
  with a `Scope-exception:` line each. When you help a person write a proposal, check every claim about the API against
  its specification and MDN.

## Commits and changes

- Conventional Commits, checked by commitlint. Types: `feat fix docs style refactor test chore ci perf`.
  Scopes: areas `main docs deps ci format git other`, packages `collection http jext storage`
  (`commitlint.config.cjs`; meanings in `.github/docs/en/CONTRIBUTING.md`). Agent files and `skills/` go under `docs`.
- Hooks (husky): `pre-commit` runs lint-staged (eslint --fix + prettier on staged `packages/**/*.ts`),
  `commit-msg` runs commitlint, `prepare-commit-msg` adds `Authored-by`, `pre-push` runs `tests:guardian`.
- **Sign every commit you wrote any part of** (ADR 0012): end the message with a blank line and
  `Co-authored-by: <Model> <email>`, one line per agent, so GitHub shows the agent's avatar next to the person.
  The person stays the author (`git config user.name`/`user.email`); never set yourself as the author. The email
  must belong to the vendor's GitHub account, or GitHub shows no avatar. Known addresses:

  | Agent       | Trailer                                                      |
  | ----------- | ------------------------------------------------------------ |
  | Claude Code | `Co-authored-by: Claude <noreply@anthropic.com>` (Claude Code may put the model name after `Claude`) |
  | Codex            | `Co-authored-by: Codex <199175422+chatgpt-codex-connector[bot]@users.noreply.github.com>` |

  An agent missing from the table still adds the line with its model name and the address of its vendor's GitHub
  account if it knows one for sure, and adds that address to this table in the same pull request; it never invents
  an address. A squash merge keeps the `Co-authored-by` lines of the branch commits in the final commit.

## Versions and releases

How it works step by step: `.github/docs/en/RELEASING.md`; the decisions: `.github/docs/adr/en/0008-versioning-and-releases.md`,
`.github/docs/adr/en/0020-main-and-release-branches.md`.

- Every user-visible change comes with a changeset in the same pull request: `npm run changeset`, or write
  `.changeset/<short-name>.md` by hand (front matter `'@metapraxis/jext-http': patch`, then one line for the
  CHANGELOG). SemVer per package: `patch` for fixes, `minor` for new behaviour, `major` for a breaking change (while
  a package is `0.x`, a breaking change is `minor`). Internal changes (tests, docs, tooling) need none.
- Never edit `version` in a `package.json` or write a version section in a `CHANGELOG.md` by hand: the release pull
  request that `release.yml` opens does both, and `@metapraxis/jext` follows the packages it depends on.
- Never run `npm publish` or `npm run release` and never create release tags: publishing happens only in CI, in
  `method-hub/Jext`, with provenance, when a version is not on npm yet.
- A package publishes only `dist/`, README, CHANGELOG and LICENSE (`files` in its `package.json`). A new runtime
  dependency stays external in its `vite.config.ts` and needs an ADR (0004).

## Definition of done

1. `npm run prettier` and `npm run lint` show no new problems in the files you touched (JSDoc included).
2. `npm run tests:guardian` and `npm run tests:size` pass; new behaviour has new tests, and old tests changed only
   where their API changed.
3. `ARCHITECTURE.md` and diagrams are updated, a user-visible change has a changeset, human docs in both `en/` and
   `ru/`; an ADR exists if the change is a decision (see above), in `adr/en/` and `adr/ru/`, with its `Owner` and
   `Agent`. The package specification (`spec/en/`, `spec/ru/`) lists new behaviour and links its tests.
4. `npm run scope:check -- <scope>` passes: every changed file belongs to the scope of the pull request title.
5. Every commit an agent wrote has its `Co-authored-by` line.
6. `.aiignore`, `.cursorignore` and `.geminiignore` stay identical if you edit one of them.
7. `npm run docs:build` passes when you touched a package on the site, its docs or `website/`.
