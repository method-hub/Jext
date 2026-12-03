# Contributing to Jext

[Русская версия](../ru/CONTRIBUTING.md)

Thank you so much for your interest in Jext! We welcome any contribution, whether it's fixing a typo, implementing a
new feature, or improving the documentation. Every bit of help is important.

This document is our guide to making the contribution process simple and effective for both you and us.

> **Jext is developed with AI agents, and so is every contribution to it.** You work through an agent that follows
> [`AGENTS.md`](../../../AGENTS.md) and answer for every line it writes: see Development with AI Agents below.

## 🏁 Principles

Every Jext package exists to **beat the best-known libraries of its kind on speed, on size and on developer
experience**. So the code has to be fast, small and elegant at once, and a change is judged by all three:

- **Speed is measured, not assumed.** A new or changed hot method gets a performance test against the competitors
  (`packages/<pkg>/tests/Performance`; for collection these are lodash, es-toolkit, remeda and ramda). It must be no
  slower than before and no slower than them.
- **Size is checked on every pull request.** Size tests (`packages/<pkg>/tests/Size`, `npm run tests:size`) bundle
  the package and its competitors for the browser, minified and gzipped, and CI fails when the package is over the
  budget of its specification, or, without a budget, not smaller than its competitors
  ([ADR 0016](../adr/en/0016-size-tests.md), [ADR 0018](../adr/en/0018-size-budgets.md)). A feature that not every app needs becomes a plugin, not core code.
- **DX is shown, not claimed.** The same task should take less code and read more clearly than with the
  alternatives. For http the lessons put jext next to fetch, XMLHttpRequest, axios, ky and ofetch.
- **Nothing is traded away silently.** Elegance that costs speed or size, or speed that costs a clear API, is a decision:
  it gets an ADR with the numbers.
- **Work goes through the harness.** An AI agent does the work under the rules of `AGENTS.md`: one task in one
  scope, tests in the same commit, docs in both languages, the checks run before the push. You lead it and review it.

## 🤝 Code of Conduct

First and foremost, please read our [Code of Conduct](../../../CODE_OF_CONDUCT.md). We are committed to creating an
open and welcoming community and expect all participants to adhere to these rules.

## 🤔 How Can I Contribute?

There are many ways to contribute:

- **🐛 Reporting Bugs:** If you find a bug, please create an [Issue](https://github.com/method-hub/Jext/issues),
  describing the problem and the steps to reproduce it in as much detail as possible.
- **💡 Suggesting Enhancements:** Have an idea to make Jext better? Create an
  [Issue](https://github.com/method-hub/Jext/issues), detailing your proposal and why it would be beneficial.
- **📝 Writing Code:** You can take on one of the existing issues or propose your own.
- **🧩 Proposing a new module:** Know a JavaScript or Web API well? Take a module that is not built yet, or suggest
  one, and bring your architecture for it (see Proposing a new module below).
- **📖 Improving Documentation:** Docs live in English and Russian; a fix in one language is welcome, and we will
  help with the other one.

## 🚀 Getting Started

Ready to make code changes? Great! Here's how to set up your environment. You need Node.js 24 or newer and npm 10
or newer.

**1. Fork and Clone the Repository**

Fork [`method-hub/Jext`](https://github.com/method-hub/Jext) on GitHub first, then clone your fork and add the upstream remote so you can push branches to `origin` and keep `develop` in sync with `upstream`:

```bash
git clone https://github.com/<your-username>/Jext.git
cd Jext
git remote add upstream https://github.com/method-hub/Jext.git
```

**2. Install Dependencies**

The project is an npm workspaces monorepo; one command installs every package:

```bash
npm ci
```

This command also sets up the Git hooks (Husky) that check your commits and pushes automatically.

**3. Core Scripts**

Run everything from the repository root:

| Command | What it does |
| --- | --- |
| `npm run tests:guardian` | Unit, integration and feature tests (the pre-push hook runs this) |
| `npm run tests` | The same plus browser tests (`npx playwright install` once first) |
| `npm test -w @metapraxis/jext-<pkg>` | Tests of one package |
| `npm run lint` / `npm run lint:fix` | ESLint, JSDoc included |
| `npm run prettier` / `npm run prettier:fix` | Prettier check / write |
| `npm run typecheck` | TypeScript type check |
| `npm run packages:build` | Builds the three packages into their `dist/` |
| `npm run docs:dev` | The documentation site with hot reload on `localhost:5173` |
| `npm run docs:build` | Checks and builds the documentation site |

**4. Find Your Way Around**

- [ARCHITECTURE.md](ARCHITECTURE.md): how the monorepo, aliases, tests, builds and the docs site fit together.
- `packages/<pkg>/docs/en/`: how one package is built, with diagrams: `README.md` and a chapter per subject.
- [AGENTS.md](../../../AGENTS.md): the full rule book. It is written for AI agents, but it is the most complete list
  of conventions for humans too.

## 🔀 Pull Request Process

When you are ready to change something, go through these steps.

1. **Start from an issue.** Describe the bug or the idea in an [Issue](https://github.com/method-hub/Jext/issues)
   first, or pick an existing one. For a large change, agree on the approach in the issue before writing code.
2. **Create a new branch from `develop`.** Never work directly in `develop` or `main`: `develop` collects the work,
   `main` holds only released code ([ADR 0011](../adr/en/0011-develop-and-main-branches.md)). Name the branch
   `<type>/<scope>-<task>`, for example `feat/collection-shuffle` or `fix/http-timeout`, and keep it short-lived:
   one task, days rather than weeks.
3. **Write code and tests with your agent.** Every change comes with tests in the same commit: new behaviour gets new test files,
   and an existing test changes only when the API it covers changes. The test layout is described in
   [ARCHITECTURE.md › Tests](ARCHITECTURE.md#tests).
4. **Update the documentation.** If you changed how something works, update the matching `ARCHITECTURE.md` in both
   `en/` and `ru/`, the JSDoc of every method you touched and the examples that use it. For every user-visible
   change add a changeset (`npm run changeset`): it names the packages, the bump and one line that the release
   writes into their `CHANGELOG.md`; never edit `CHANGELOG.md` by hand ([RELEASING.md](RELEASING.md)). If you made a decision that changes the
   architecture or how the project is used, add an ADR (see
   Documentation and decisions below).
5. **Ensure all checks pass.** Run `npm run prettier`, `npm run lint` and `npm run tests:guardian`. If you touched a
   package on the docs site, its docs or `website/`, run `npm run docs:build` as well.
6. **Make a commit.** We use [Conventional Commits](https://www.conventionalcommits.org/) (see below). This is a
   **strict requirement**: the Git hook will not let you create a commit that does not follow it.
7. **Open a Pull Request.** Push your branch and open a Pull Request to `develop` of `method-hub/Jext` (the default
   branch). Fill out the PR template that appears automatically and link the issue (`Closes #123`). Its title is a
   Conventional Commit: the PR is squash-merged and the title becomes the commit in `develop`.
8. **Go through the review.** CI must be green. Answer the review comments with new commits rather than force-pushes,
   so the reviewer sees what changed. A maintainer merges the PR once it is approved. Releases are cut by the
   maintainers: `develop` goes into `main` through one pull request ([RELEASING.md](RELEASING.md)).

A change is done when:

- Prettier and ESLint show no new problems in the files you touched, JSDoc included;
- `npm run tests:guardian` passes and new behaviour has new tests;
- `ARCHITECTURE.md` and diagrams are updated, a user-visible change has a changeset, human docs in both `en/` and `ru/`, and an ADR exists
  if the change is a decision;
- `npm run docs:build` passes if you touched a package on the site, its docs or `website/`.

## ☑️ Commit Message Guidelines

We use `commitlint` to strictly enforce the format of commit messages (`commitlint.config.cjs`). This helps us
generate the changelog and makes navigating the project history easier.

**Message Structure:**

```text
<type>(<scope>): <short description>
```

**Example:** `feat(collection): add 'shuffle' to arrays`

### Available `<type>`s

- `feat`: A new feature.
- `fix`: A bug fix.
- `docs`: Documentation only changes.
- `style`: Code style changes (formatting, missing semicolons, etc.).
- `refactor`: A code change that neither fixes a bug nor adds a feature.
- `perf`: A code change that improves performance.
- `test`: Adding missing tests or correcting existing tests.
- `ci`: Changes to CI/CD configuration and scripts.
- `chore`: Other changes that don't modify source or test files (build configuration, tooling).

### Available `<scope>`s

- `main`: The whole repository: tooling or several packages at once, only when a person chose it.
- `docs`: Documentation, agent files and the issue and pull request templates.
- `deps`: Dependency management or updates.
- `ci`: Changes to CI/CD (GitHub Actions).
- `format`: Formatting-related changes.
- `git`: Changes related to Git (hooks, `.gitignore`).
- `other`: Anything that doesn't fit into the other scopes.

A change inside one package uses the package name as its scope: `collection`, `http` or `jext`.

The scope is also the work area of the pull request. `scopes.yaml` lists for each scope the files it owns, the shared
places it may touch and the shared files that need a `Scope-exception: <path> <why>` line in the description; the
workflow `scope.yml` fails a pull request that changes anything else. Run `npm run scope:check -- <scope>` before
you push. A change that belongs to another area goes into its own pull request, merged first
([ADR 0015](../adr/en/0015-work-scopes.md)).

### Git hooks

| Hook | Runs |
| --- | --- |
| `pre-commit` | `lint-staged`: `eslint --fix` and Prettier on the staged `packages/**/*.ts` files |
| `commit-msg` | `commitlint` |
| `prepare-commit-msg` | adds an `Authored-by` line |
| `pre-push` | `npm run tests:guardian` |

### Commits written with an AI agent

When an agent wrote any part of a commit, the message ends with a `Co-authored-by` line for it, so GitHub shows the
agent next to you. You stay the author. Claude Code adds the line by itself; other agents follow the rule from
`AGENTS.md` › Commits and changes, which lists the known addresses:

```text
feat(http): add jitter to retry delays

Co-authored-by: Claude <noreply@anthropic.com>
```

## 🎨 Code Style

We use **Prettier** for automatic code formatting and **ESLint** for static code analysis. The configurations are
located in `.prettierrc.cjs` and `eslint.config.cjs` respectively: 4-space indent, single quotes, 120 columns.

- Every class, interface, type alias and method needs JSDoc, and the public API needs `@example`; ESLint checks it.
  The rules: [ARCHITECTURE.md › JSDoc](ARCHITECTURE.md#jsdoc).
- One class per file, default export, the file named after the class.
- Every class member has an explicit `public`, `protected` or `private`.
- Values are immutable: methods return a new value and never mutate the old one.
- Code inside a package is imported through aliases (`@Collection/*`, `@Http/*`).
- No runtime dependencies unless an ADR allows one.

## 📚 Documentation and decisions

- Human docs exist in English and Russian (`en/`, `ru/`) with the same sections in the same order. Change both in
  the same pull request.
- `ARCHITECTURE.md` answers how something is built now; an **ADR** (Architecture Decision Record) answers why it is
  built this way and what was rejected.
- Write an ADR only for a decision that changes the architecture or how the project is used: structure or patterns,
  package boundaries, public API or return types, a new dependency, a choice between real alternatives. Not for bug
  fixes, renames, refactors, lint fixes, tests or doc edits.
- A decision that affects more than one package, the tooling or the process goes to
  [`.github/docs/adr/`](../adr/en/README.md); anything else goes to `packages/<pkg>/adr/`. Copy
  [the template](../adr/en/0000-template.md), take the next number and add the ADR to the index of its folder. Accepted
  ADRs are not edited: a new ADR supersedes the old one.
- Every ADR is written in English (`adr/en/`, canonical) and in Russian (`adr/ru/`), with the same file name, in the
  same pull request. Its header names the `Owner`, the GitHub nick and email of the person who took the decision and
  answers for it, and the `Agent`, the AI model that wrote it, or `none`
  ([ADR 0012](../adr/en/0012-bilingual-adr-owner-and-agent.md)).
- A **specification** says what a package must do: [`.github/docs/spec/`](../spec/en/README.md) for every package,
  `packages/<pkg>/spec/` for one. New behaviour adds a requirement there, with links to its tests, in both languages
  ([ADR 0013](../adr/en/0013-specifications.md)).

## 🤖 Development with AI Agents

Jext is developed on AI rails: **every contribution is made with an AI agent**. All instructions for agents live in
one file, [`AGENTS.md`](../../../AGENTS.md), plus `packages/<pkg>/AGENTS.md` for each package. Claude Code reads it
through `CLAUDE.md`, Gemini through `GEMINI.md`, and Cursor and Codex read `AGENTS.md` directly. Together with the
work scopes, the hooks and CI, this is the harness: the agent works inside it, and you lead the agent.

Why we require it: one rule book applied the same way every time keeps a large monorepo consistent, and the checks
catch the rest. The agent does the routine (tests for every case, both languages of the docs, the spec, the
changeset); you spend your time on the decisions.

What every pull request needs:

- **An agent that reads `AGENTS.md`.** Claude Code, Codex, Cursor or Gemini; another one works if it reads the file.
- **One task, one scope.** The scope of the pull request title (`feat(http): …`) limits the files it may change
  ([`scopes.yaml`](../../../scopes.yaml), [ADR 0015](../adr/en/0015-work-scopes.md)). The agent runs
  `npm run scope:check -- <scope>` before the push; when it needs a file outside the scope, it stops and tells you.
- **The agent signs its commits** with `Co-authored-by` (see Commits written with an AI agent above), and the pull
  request template names the agent.
- **You stay the author and the reviewer.** You answer for every line: read the diff and the output of the checks
  yourself, not only the agent's summary of them.

```mermaid
flowchart LR
    A[Issue] --> B[Discuss the task]
    B --> C[Questions and debate]
    C --> D[Best option]
    D --> E[Code + tests]
    E --> F[Refactor]
    F --> G[Run checks]
    G --> H[Docs + ADR]
    H --> I[Commit and push]
    I --> J[Pull Request]
```

1. **Give the agent the issue.** Paste the link or the text of the issue, so the agent works on a task with a clear
   goal and acceptance criteria rather than on a one-line wish.
2. **Talk the task through.** Ask the agent to restate the task in its own words, read the package `AGENTS.md` and
   `ARCHITECTURE.md`, and list the files it is going to touch. Do not let it write code yet.
3. **Ask questions and argue.** Let the agent ask its questions, and ask yours: what are the alternatives, what breaks,
   what happens to the public API, how is it tested. Push back on weak arguments and ask it to defend its choices.
4. **Choose the best option.** Agree on one approach. If the choice changes the architecture or how the project is
   used, it is a decision: the agent records it as an ADR.
5. **Implement the task and its tests.** The agent writes the code and the tests in the same change, following the
   test layout and naming rules, with negative cases next to the positive ones.
6. **Refactor.** Once the tests are green, ask the agent to clean up: remove duplication, simplify, check the naming
   and the JSDoc. The tests must stay green.
7. **Run the checks.** `npm run prettier`, `npm run lint`, `npm run tests:guardian`, and `npm run docs:build` when
   the docs site is affected. Read the output yourself, not only the agent's summary of it.
8. **Update the documentation.** The agent updates what the change touched: `ARCHITECTURE.md` and diagrams in both
   languages, JSDoc, examples, a changeset for a user-visible change, and adds an ADR to the right `adr/` folder if a decision
   was made.
9. **Commit and push.** The agent writes a Conventional Commit message with the right type and scope, pushes the
   branch and opens a Pull Request that fills the template. Review the diff yourself before you ask anyone else to.

A good first message to an agent:

```text
Here is issue #123: <link or text>. Read AGENTS.md and the package docs, restate the task, list the files you
will change and ask me everything that is unclear. Do not write code until we agree on the approach.
```

Before you open the pull request, check the agent's work:

- the diff touches only what the task needs, inside its scope (`npm run scope:check -- <scope>` passes);
- every new behaviour has a test, with negative cases, and no old test changed without a reason;
- the docs, the spec and the ADR say the same as the code, in English and in Russian;
- the agent did not silence a check: no skipped test, no disabled lint rule, no `any` to make the types pass;
- you can explain every line yourself. If you cannot, ask the agent until you can.

## 🧩 Proposing a new module

Jext grows module by module: every package wraps one JavaScript or Web API and has to beat its native form and the
best-known libraries. Modules that are not built yet are listed as
[issues](https://github.com/method-hub/Jext/issues). Take one of them, or suggest a new one, and bring your own
architecture and your vision of how to build it. A module starts as a discussion, not as code.

**Who can propose.** Someone who knows the underlying API well: its specification, how browsers (and Node, where it
applies) differ, its pitfalls, and the libraries people use for it today. This expertise is what we ask for, and the
proposal has to show it.

**0. Research the API.** Before the issue, run one deep research on the API: the research mode of a model (Gemini
Deep Research, ChatGPT deep research, Claude Research…), not a chat answer. The report lists its sources; an answer
without sources does not count. Check every claim you take from it against the specification or MDN. The report is
attached to the issue and later to the pull request; it is not stored in the repository.

**1. Open a "Module proposal" issue.** The template asks for:

- the deep research report, as a file or a link;

- the API and links to its specification (WHATWG, W3C, TC39) and to MDN;
- what the module adds over the native API: less code, a new capability, or the same behaviour in every browser.
  A module that adds none of these is not needed;
- runtime support: which browsers and versions, Node or not, what is missing where;
- the known pitfalls of the API and how the module handles them;
- a comparison with two or three libraries that solve the same task;
- the public API you propose, as TypeScript interfaces, and one task written with the native API and with the module;
- your experience with this API.

**2. Discuss it.** The maintainers, the community and the agents discuss the architecture of the module from the
report: they ask questions and argue, and your agent helps you answer and rework the design. When the discussion runs
into a conflict or a dispute that the report does not settle, run another deep research, up to three in all. Each new
research gets, as its input, the earlier reports and the discussion of the issue, of people and of agents alike, and
its report is attached to the issue too. The maintainer decides whether the module is accepted and with which API.

**3. Open the proposal pull request.** It holds the design and the code at the level of interfaces, without the
implementation, and its description links the research reports of the issue:

- `packages/<name>/` with `AGENTS.md`, `README.md` and `RUADME.md` (how the module will be used);
- `spec/{en,ru}/` with the requirements, all `planned` ([ADR 0013](../adr/en/0013-specifications.md));
- `adr/{en,ru}/0001-…` with the main decision and the alternatives you rejected;
- `docs/{en,ru}/README.md` with the architecture: the classes, a Mermaid diagram, how one call goes through them;
- `index.ts` and the interfaces and types of the public API in `src/`, with JSDoc and `@example`; no class or
  function has a body yet, and `npm run typecheck` passes.

A new package also needs its scope in `commitlint.config.cjs` and `scopes.yaml`. These are shared files, so the
maintainer agrees to it in the issue, and the pull request carries a `Scope-exception:` line for each of them.

**4. Implement it.** After the proposal is merged, the implementation comes in pull requests in the scope of the new
module, each with its tests, and each turns its requirements from `planned` into `done`.

## 📄 License

By contributing, you agree that your contributions will be licensed under the [MIT License](../../../LICENSE) that
covers the project.
