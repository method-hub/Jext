# 0015. Every task has a work scope, and CI checks it

[Русская версия](../ru/0015-work-scopes.md)

- Status: accepted
- Date: 2026-12-02
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

Agents get tasks like "change http" and sometimes fix something in another package or in the shared tooling "while
they are here". Such a change is not what the person asked for, is not reviewed as part of its own area and mixes
two histories in one squashed commit. Commit and pull request titles already carry a scope (`feat(http): …`,
checked by commitlint), but nothing said which files a scope may touch.

## Decision

- `scopes.yaml` in the root maps every commitlint scope to globs: `owns` (the area of the task), `may` (shared
  places: docs, root tests, changesets; only what the task needs), `ask` (files every area depends on: the root
  `package.json`, the lock file, TypeScript, Vitest and ESLint configs, workflows) and `never` (other areas). A file
  in no list is outside the scope.
- The scope of a task is the scope of its pull request title. Agents read `scopes.yaml` before they change files.
- An agent blocked by a file outside its scope stops and tells the person what has to change and why. The person
  chooses: a separate pull request in the scope of that file, merged first, after which the first one takes
  `develop` and goes on (the default); or a wider scope for this pull request, up to `main` (the whole repository).
  An agent never widens a scope or opens a pull request in another area on its own.
- A file in `ask` passes when a person agreed and the description has `Scope-exception: <path> <why>`.
- `npm run scope:check` (`.github/scripts/check-scope.mjs`) compares the files changed since `develop` with the
  scope; the workflow `scope.yml` runs it on every pull request and again when its title or description changes.

## Consequences

- A pull request touches one area, so its title, its review and its squashed commit say the same thing.
- A cross-area change is visible: a separate pull request, the scope `main` or a `Scope-exception` line.
- `yaml` becomes a root devDependency for the script; nothing is added to the packages.
- A new package or folder needs its entry in `scopes.yaml`, or every pull request that touches it fails.

## Alternatives considered

- A rule in `AGENTS.md` only: agents forget it under pressure, and nothing shows the breach to the reviewer.
- CODEOWNERS: it asks for reviewers per path but does not stop a pull request from mixing areas, and there is one
  maintainer.
- A scope list inside the pull request description: free text, easy to get wrong; the title already has the scope.
