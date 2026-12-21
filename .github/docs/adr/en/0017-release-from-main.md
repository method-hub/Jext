# 0017. The release pull request is opened from main

[Русская версия](../ru/0017-release-from-main.md)

- Status: Superseded by [0020](0020-main-and-release-branches.md)
- Date: 2026-12-03
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

By [0011](0011-develop-and-main-branches.md) `release.yml` turned pending changesets into the pull request
"chore(main): release packages" into `develop` on every push to `develop`. Nothing is released yet, so that pull
request stayed open and changed after every merged change, and its title, with the commitlint scope `main`, read as if
`main` were being released. The owner wants the release to start only when `develop` is merged into `main`.

## Decision

- `release.yml` runs only on a push to `main` (and by hand). One job, `release`, with
  [changesets/action](https://github.com/changesets/action): pending changesets open or update the pull request
  "chore(main): release packages" into `main` (branch `changeset-release/main`); without them it publishes the
  versions npm does not have yet, as before.
- That pull request is opened with `GITHUB_TOKEN`, which starts no workflow, so the job starts `main.yml` and
  `docs.yml` on its branch by hand (`workflow_dispatch`), and the required checks `ci` and `docs` report on it.
  `main.yml` gets a `workflow_dispatch` trigger for that.
- After a release `main` holds versions and CHANGELOGs that `develop` lacks. The job opens the pull request
  `main` → `develop` ("chore(main): bring the release into develop") when `main` changed files since its last common
  commit with `develop`; a merge of `develop` into `main` changes none, so it opens none.
- The rest of 0011 stays: work goes to `develop`, `develop` → `main` is merged with a merge commit.

## Consequences

- Nothing about a release happens on `develop`; the pull request into `develop` from 0011 is closed.
- A release takes three merges: `develop` → `main`, the release pull request into `main`, then `main` → `develop`
  (squashed, like every merge into `develop`). Its content is what `main` already checked, so its checks are those of
  the head commit of `main`.
- `main` also receives the release pull request, not only `develop` → `main`.
- The guard "pending changesets on `main` stop the publish job" is gone: on `main` they now open the release pull
  request.

## Alternatives considered

- Keep the pull request on `develop` and rename it: the noise stays; rejected by the owner.
- Bump the versions on `develop` by hand before `develop` → `main`: a step people forget; rejected.
- Version and publish in one push to `main` with no pull request: no review of the versions and CHANGELOGs; rejected.
