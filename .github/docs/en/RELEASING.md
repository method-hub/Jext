# Releasing Jext

[Русская версия](../ru/RELEASING.md)

How a change gets from a pull request to npm and to the documentation site. The decision behind it:
[ADR 0008](../adr/en/0008-versioning-and-releases.md).

## What is published

| Folder                | npm package                   | Contents of the tarball                                       |
| --------------------- | ----------------------------- | ------------------------------------------------------------- |
| `packages/http`       | `@metapraxis/jext-http`       | `dist/` (`index.mjs`, `index.cjs`, `index.umd.js`, `types/`), README, CHANGELOG, LICENSE |
| `packages/collection` | `@metapraxis/jext-collection` | the same                                                      |
| `packages/jext`       | `@metapraxis/jext`            | the same; depends on the two packages above, does not bundle them |

The root (`jext-monorepo`) and `website/` (`jext-website`) are private and never published. Each package builds
itself with `vite build` (`npm run packages:build` builds all three, the aggregator last because its types come from
the other two). `prepack` copies the root `LICENSE` into the package; the copy is ignored by git.

For now only `@metapraxis/jext-http` is released: `@metapraxis/jext-collection` and `@metapraxis/jext` are
`"private": true` and in `ignore` of `.changeset/config.json`, so changesets neither bumps nor publishes them, and
their changesets wait in `.changeset-later/`, which changesets does not read (a pending changeset of an ignored
package would keep `release.yml` from publishing). To bring a package back, remove both lines and move its changesets
back to `.changeset/`.

## Branches

Work goes to `main`, releases go to `release` ([ADR 0020](../adr/en/0020-main-and-release-branches.md)). `main` is the
default branch: every pull request targets it. `release` receives only the pull request `main` → `release` and the
release pull request, so `release`, npm and the site always show the same released version. Nothing about a release
happens on `main`.

```mermaid
flowchart LR
    T[feat/http-…<br/>short-lived branch] -->|PR, squash| D[main]
    D -->|PR main → release,<br/>merge commit| M[release]
    M -->|release.yml| RP[PR chore main: release packages<br/>into release]
    RP -->|merge commit| M
    M -->|release.yml| P[npm publish + tags<br/>+ GitHub releases]
    M -->|release.yml| B[PR release → main<br/>the new versions]
    B -->|squash| D
    M -->|docs.yml| S[site on Pages]
```

## The three workflows

```mermaid
flowchart LR
    PR[pull request<br/>to main or release] --> CI[main.yml<br/>lint, typecheck, tests,<br/>size, browser, build]
    PR --> DB[docs.yml<br/>docs:build]
    PR --> SC[scope.yml<br/>scope:check]
    D[push to main] --> CI
    D --> DB
    M[push to release] --> CI
    M --> DD[docs.yml<br/>docs:build + deploy to Pages]
    M --> V{release.yml<br/>files in .changeset/?}
    V -- yes --> RP[opens or updates the pull request<br/>chore main: release packages<br/>into release, starts CI on it]
    V -- no --> P[changeset publish:<br/>versions not on npm yet<br/>+ git tag + GitHub release]
    P --> B[opens the pull request release → main<br/>when release changed files]
```

- `.github/workflows/main.yml`: every pull request and push to `main` and `release`, and a manual run (`release.yml`
  starts it on the release pull request). ESLint, Prettier, the type
  check (`npm run typecheck`), unit, integration, feature and browser tests (Vitest) and `npm run pack:dry`, which
  builds the three packages and lists the files npm would publish.
- `.github/workflows/scope.yml`: every pull request, and again when its title or description changes. Checks that
  the changed files belong to the scope of the title in `scopes.yaml` (`npm run scope:check`,
  [ADR 0015](../adr/en/0015-work-scopes.md)).
- `.github/workflows/docs.yml`: builds the site (`npm run docs:build`, which fails on a dead link or an
  undocumented export) on every pull request and push to `main` and `release`; only on `release` it also deploys it to
  GitHub Pages at `/<repository>/`.
- `.github/workflows/release.yml`: only in `method-hub/Jext`, only on a push to `release`. Its one job, `release`, uses
  [changesets/action](https://github.com/changesets/action): it opens the release pull request or publishes, then
  opens the pull request `release` → `main`, described below.

### The jobs of CI

A change runs only the checks it needs. The first job, `changes`, runs `.github/scripts/changes.sh`: it compares a
pull request with its base (a push with the commit before it) and sorts the changed files into areas.

| Changed files | Runs |
| --- | --- |
| `packages/http/**` | all checks; the tests of collection are left out |
| `packages/collection/**` | all checks; the tests of http are left out |
| `packages/jext/**` | all checks; the tests of http and collection are left out, the root tests (which use the packages together) run |
| shared files: `package*.json`, `tsconfig.json`, the Vitest and ESLint configs, `tests/**`, `.github/workflows/**`, `.github/scripts/**` | everything |
| docs only: `*.md`, `.github/docs/**`, `website/**`, `adr/`, lessons' texts | no checks of `main.yml`; only the site build of `docs.yml` |

An unknown base (a new branch, a forced push) counts as "everything changed". http and collection do not import each
other, so a change to one cannot break the tests of the other; jext re-exports both and has no tests of its own.

The checks then run in parallel, each with its own `npm ci` from the npm cache, so a failure in one does not hide
the others:

| Job | What it runs | Node |
| --- | --- | --- |
| `lint` | `npm run lint`, `npm run prettier` | 24 |
| `typecheck` | `npm run typecheck` | 24 |
| `tests (node 24)`, `tests (node 26)` | `npm run tests:guardian` (unit, integration, feature) without the skipped packages | 24 and 26 |
| `size` | `npm run tests:size`: each package against its competitors, min + gzip ([ADR 0016](../adr/en/0016-size-tests.md)), without the skipped packages | 24 |
| `browser` | `npm run tests:browser` in Chromium, Firefox and WebKit, in the `mcr.microsoft.com/playwright` image of the version in `package-lock.json` | 24 |
| `build` | `npm run pack:dry`: the package builds and the files npm would publish | 24 |

The last job, `ci`, waits for all of them and fails if one failed; a check that was not needed is skipped and counts
as passed. The branch rules of `main` and `release` require only two checks: `ci` from `main.yml` and `docs` from
`docs.yml` (which builds the site when the docs, the lessons or the sources it takes JSDoc from changed, and always
on `release`). A new or renamed job therefore needs no change to the rules.

Development needs Node 24 or newer: 24 is the oldest supported LTS line, 26 the newest. The packages themselves run
in browsers and do not depend on the Node version.

## Releasing step by step

1. **In a pull request to `main`**, for every change users notice, run `npm run changeset`. It asks which
   packages changed and how (patch, minor, major) and writes a short markdown file in `.changeset/`; the text becomes
   the CHANGELOG line. Commit it with the change. Internal changes (tests, docs, tooling) need no changeset.
2. **Merge the pull request into `main`.** Nothing about a release happens there: the changesets wait on
   `main`, and several merged changes collect until you release.
3. **Open the pull request `main` → `release` and merge it with a merge commit**, not a squash, so the two branches
   keep one history.
4. **`release.yml` opens the release pull request into `release`.** It sees pending changesets and opens
   "chore(main): release packages" into `release` (or updates it), branch `changeset-release/release`. It runs
   `npm run release:version`: changesets bumps the versions, raises the dependencies of `@metapraxis/jext` on the
   bumped packages, writes the CHANGELOG sections, deletes the used changeset files, and npm refreshes
   `package-lock.json`. The pull request is opened with `GITHUB_TOKEN`, which starts no workflow, so the job starts
   `main.yml` and `docs.yml` on its branch by hand: the required checks report on it.
5. **Merge the release pull request into `release`** with a merge commit.
6. **`release.yml` publishes from `release`.** It runs `npm run release`: `packages:build`, then `changeset publish`,
   which publishes every package whose version is not on npm yet, with
   [provenance](https://docs.npmjs.com/generating-provenance-statements), creates the git tag
   (`@metapraxis/jext-http@0.1.0`) and a GitHub release with the CHANGELOG section. `docs.yml` deploys the site.
7. **Merge the pull request `release` → `main`** that the same run opens ("chore(main): bring the release into
   main"): it gives `main` the new versions and CHANGELOGs, so the next `main` → `release` does not conflict.
   It is opened only when `release` changed files since its last common commit with `main`; a merge of `main`
   into `release` changes none.

A push to `release` without a version change publishes nothing: `changeset publish` skips versions npm already has. A
fix that cannot wait takes the same path, only faster.

`npm run release:status` shows which packages the pending changesets will bump.

## Before the first release (once, by the owner)

- npm: an automation (or granular, publish-only) token of an account in the `@metapraxis` organisation, saved as the
  repository secret `NPM_TOKEN` (Settings › Secrets and variables › Actions). Without it the release pull request
  still works and publishing is skipped with a warning.
- Settings › Actions › General › Workflow permissions: allow GitHub Actions to create and approve pull requests.
- Settings › Pages › Source: GitHub Actions.
- Settings › Environments › github-pages › Deployment branches: allow `release`, the branch `docs.yml` deploys from.
- Settings › General › Default branch: `main`. Settings › Rules › Rulesets: protect `main` and `release` (pull
  request required, no force push, no deletion, the CI and Docs checks required); allow only squash merges into
  `main` and merge commits into `release`.
- The release pull request is opened with `GITHUB_TOKEN`, so GitHub does not run CI on it by itself; `release.yml`
  starts `main.yml` and `docs.yml` on its branch. Its changes are only versions and CHANGELOGs.

## Checking locally

| Command                 | What it does                                                                   |
| ----------------------- | ------------------------------------------------------------------------------ |
| `npm run packages:build`| Builds the three packages into their `dist/`                                   |
| `npm run pack:dry`      | Builds and lists the files of each tarball, nothing is written                 |
| `npm run publish:dry`   | Builds and runs `npm publish --dry-run` for each package, nothing is published |
| `npm run release:status`| Lists the pending changesets and the bumps they make                           |

Never run `npm run release` or `npm publish` from a laptop: releases go through CI only.

## CHANGELOG

Each package has its own `CHANGELOG.md`. Changesets writes every new version right below the title. Everything that
happened before the first public release stays below it under "Before the first public release", in the
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) sections it was written in.
