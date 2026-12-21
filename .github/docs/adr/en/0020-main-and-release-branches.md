# 0020. Work goes to main, releases go out from release

[Русская версия](../ru/0020-main-and-release-branches.md)

- Status: accepted
- Date: 2026-12-21
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude Opus 5.5 (Claude Code)

## Context

By [0011](0011-develop-and-main-branches.md) and [0017](0017-release-from-main.md) work goes to `develop` (the default
branch) and releases go out from `main`. Before the first npm release the owner wants the usual names: `main` is the
branch everyone clones and targets, and a separate `release` branch holds what is published. Contributors and agents
expect a pull request into `main`; a default branch named `develop` is one more thing to explain.

## Decision

- The branches are renamed in GitHub: `main` → `release`, then `develop` → `main`. `main` becomes the default branch.
  The history stays, nothing is rebuilt.
- `main` takes the role of `develop`: every pull request targets it and is squash-merged; nothing about a release
  happens on it.
- `release` takes the role of the old `main`: it receives only the pull request `main` → `release` (merge commit) and
  the release pull request. A push to it runs `release.yml` (the release pull request "chore(main): release packages"
  from `changeset-release/release`, or the publish), the scenario tests ([0019](0019-scenario-tests.md)) and the
  deploy of the site in `docs.yml`. After a release `release.yml` opens the pull request `release` → `main`.
- `main.yml`, `docs.yml` and `scope.yml` run on pushes and pull requests to `main` and `release`; `scope:check` and
  changesets (`baseBranch`) compare with `main`.
- The rulesets move with the names: `main` squash only, `release` merge commits only, both require `ci` and `docs`.
  The Pages environment allows deployments from `release`.

## Consequences

- Same flow as 0011 and 0017, other names: `develop` → `main`, `main` → `release`. The commitlint scope `main` (the
  whole repository) is not a branch and keeps its meaning.
- A clone, a fork and a pull request start on `main` without extra steps.
- The workflows of this change reference the new names, so it is merged right after the rename: GitHub retargets its
  pull request from `develop` to the new `main`, and CI runs on it there. Nothing else is merged in between.
- Links to `blob/develop/…` stop working after the rename; GitHub redirects links to a renamed branch, and new links
  use `blob/HEAD/…`.

## Alternatives considered

- Keep `develop` and `main`: works, but the default branch keeps an unusual name; rejected by the owner.
- Trunk-based with only `main` and tags for releases: no branch that always equals what npm has, and the site would
  deploy from tags; rejected.
- Create `release` from `main` and delete `develop` without renaming: loses the branch history and its rulesets;
  renaming keeps both.
