# 0011. Two branches: develop for work, main for releases

[Русская версия](../ru/0011-develop-and-main-branches.md)

- Status: Superseded by [0020](0020-main-and-release-branches.md)
- Date: 2026-12-02
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Gemini

## Context

Everything was merged into `main`, which was also the branch that built the release pull request, published to npm
and deployed the documentation site. So the site described code that was not released yet, and every change to the
harness or the docs landed next to the released code. One long-lived branch per package was considered too: the
packages share the lockfile, `tsconfig.json`, the test and lint configs, CI and the site, and `packages/jext`
depends on the others, so such branches would conflict on almost every merge, while Changesets already versions each
package on its own ([0008](0008-versioning-and-releases.md)).

## Decision

Two long-lived, protected branches. `develop` is the default branch: every pull request, from a fork or not, targets
it and is squash-merged from a short-lived branch named `<type>/<scope>-<task>` (`feat/http-retry-jitter`).
`main` holds only released code and receives only the pull request `develop` → `main`, merged with a merge commit so
the histories never diverge. Nobody pushes to either branch directly.

CI and the site build run on pushes and pull requests to both branches. `release.yml` on `develop` turns pending
changesets into the pull request "chore(main): release packages" into `develop` (`baseBranch: develop`); on `main`
it only publishes the versions that are not on npm yet and fails if changesets are still pending. The site is
deployed only from `main`. This supersedes "on main" in [0008](0008-versioning-and-releases.md) for the release
pull request. A fix that cannot wait takes the same path: `develop`, release pull request, `develop` → `main`.

## Consequences

`main`, npm and the site always show the same released version. A release takes two merges: the release pull
request into `develop`, then `develop` into `main`. Merging `develop` into `main` before the release pull request
stops the publish job until it is done. Forks sync `develop`, not `main`. A maintenance branch
(`release/<pkg>-<major>.x`) is created from a tag only when an old major needs a fix.

## Alternatives considered

- Trunk on `main` only: simplest, but the site and `main` run ahead of npm.
- A long-lived branch per package: constant conflicts in shared files, and the automation would have to run on each.
- Full git-flow with `release/*` and `hotfix/*` branches: more ceremony than three packages and one team need.
