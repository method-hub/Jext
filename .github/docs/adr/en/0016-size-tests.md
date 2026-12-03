# 0016. Size tests compare each package with its competitors and gate CI

[Русская версия](../ru/0016-size-tests.md)

- Status: accepted, amended by [0018](0018-size-budgets.md)
- Date: 2026-12-02
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

The goal of every package is to beat the best-known libraries of its kind on speed, size and developer experience
([JEXT-GOAL-02](../../spec/en/goal/JEXT-GOAL-02.md)). Speed has performance tests ([0005](0005-test-taxonomy.md)),
but size was measured by hand: a number in a pull request goes stale with the next change, and nothing stops a
change that makes a package bigger than its competitors. For http the size is also what decides which features stay
in the core and which become plugins.

## Decision

A sixth test type, **Size**: `packages/<pkg>/tests/Size/<Subject>/*.size.test.ts`, the Vitest project `size`.

- A size test bundles an entry the way an app does for the browser: esbuild, `bundle`, `minify`, ESM,
  `platform: 'browser'`, then gzip at level 9. It builds the package from source through its aliases, so no build is
  needed, and each competitor from `node_modules` with the import an app would write (`export { default } from 'ky'`).
- It fails when the package is not smaller than a competitor: `expect(ours).toBeLessThan(theirs)`. There is no
  budget in kilobytes: the competitors are the budget. A competitor the package does not beat yet is measured and
  logged, and gets its check together with the change that makes the package smaller; the requirement stays
  `planned` until then.
- Every size the file measured is logged as a table (`--reporter=verbose`), and the numbers go into the pull request.
- Unlike performance tests, size tests gate CI: a size is exact on any runner. They run in the CI job `size`,
  in `npm run tests` and through `npm run tests:size` (`tests:size:<pkg>` for one package). `esbuild` is a dev
  dependency of the root.
- A size test has no negative case: esbuild fails the build on an import that does not exist, so a bundle that lost
  the code under test cannot pass as a small one.

## Consequences

A pull request that makes a package bigger than a competitor is red, and the reviewer sees the numbers. Size tests are
fast (about 300 ms for http). The test file repeats its esbuild call, because test files are self-contained. The
numbers are esbuild's; an app on another bundler gets sizes a few per cent apart, the same for every library.

## Alternatives considered

- size-limit or bundlesize with a budget in kilobytes: a budget says nothing about the competitors and needs updating
  by hand; one more tool outside Vitest.
- Measuring `dist/` after `npm run build`: needs a build first and measures our UMD and CommonJS files, which apps do
  not bundle; competitors would be measured differently.
- Size as a performance test that only logs: nothing would stop a regression.
