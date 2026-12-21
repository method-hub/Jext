# Architecture Decision Records

[Русская версия](../ru/README.md)

Why Jext is built the way it is: decisions that affect the whole repository. Decisions that affect a single
package live in `packages/<pkg>/adr/`. Every record exists in English, which is canonical, and in Russian. What gets
an ADR and how: [0001](0001-record-architecture-decisions.md) and [0012](0012-bilingual-adr-owner-and-agent.md),
template [0000-template.md](0000-template.md).

| No. | Decision | Status |
| --- | --- | --- |
| [0001](0001-record-architecture-decisions.md) | Record architecture decisions | accepted, language and layout superseded by [0012](0012-bilingual-adr-owner-and-agent.md) |
| [0002](0002-agents-md-single-source.md) | AGENTS.md is the single source of agent instructions | accepted |
| [0003](0003-npm-workspaces-monorepo.md) | Monorepo on npm workspaces | accepted, package names superseded by [0008](0008-versioning-and-releases.md) |
| [0004](0004-no-runtime-dependencies.md) | No runtime dependencies | accepted |
| [0005](0005-test-taxonomy.md) | Test types and where they live | accepted, runners superseded by [0009](0009-browser-tests-vitest.md) and [0010](0010-all-tests-vitest.md), feature tests superseded by [0014](0014-feature-tests-without-mocks.md) |
| [0006](0006-jsdoc-required.md) | JSDoc on every member, checked by ESLint | accepted |
| [0007](0007-docs-site.md) | Documentation site generated with VitePress and TypeDoc | accepted |
| [0008](0008-versioning-and-releases.md) | Package names, versions and releases with Changesets | accepted, release branch superseded by [0011](0011-develop-and-main-branches.md) |
| [0009](0009-browser-tests-vitest.md) | Browser tests on Vitest Browser Mode with Playwright | accepted, "other types stay on Jest" superseded by [0010](0010-all-tests-vitest.md) |
| [0010](0010-all-tests-vitest.md) | All tests on Vitest, in Node unless a file asks for jsdom | accepted |
| [0011](0011-develop-and-main-branches.md) | Two branches: develop for work, main for releases | superseded by [0020](0020-main-and-release-branches.md) |
| [0012](0012-bilingual-adr-owner-and-agent.md) | ADRs in English and Russian, with the person and the agent behind each decision | accepted |
| [0013](0013-specifications.md) | Every package has a specification: numbered requirements with a status and their proof | accepted |
| [0014](0014-feature-tests-without-mocks.md) | Feature tests run a whole slice without mocks | accepted |
| [0015](0015-work-scopes.md) | Every task has a work scope, and CI checks it | accepted |
| [0016](0016-size-tests.md) | Size tests compare each package with its competitors and gate CI | accepted, amended by 0018 |
| [0017](0017-release-from-main.md) | The release pull request is opened from main | superseded by [0020](0020-main-and-release-branches.md) |
| [0018](0018-size-budgets.md) | A package may set a size budget instead of its competitors | accepted |
| [0019](0019-scenario-tests.md) | Scenario tests: real faults, run only on the way to main | accepted, the branch renamed to release by [0020](0020-main-and-release-branches.md) |
| [0020](0020-main-and-release-branches.md) | Work goes to main, releases go out from release | accepted |

Package decisions: [collection](../../../../packages/collection/adr/en/README.md), [http](../../../../packages/http/adr/en/README.md).
