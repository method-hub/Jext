# Contributing to Jext

Thank you for your interest in Jext! This page is a short preview. The full guides:
**[English](.github/docs/en/CONTRIBUTING.md)** · **[Русский](.github/docs/ru/CONTRIBUTING.md)**.

> **Every contribution is made with an AI agent** that follows [AGENTS.md](AGENTS.md). You lead it and answer for
> every line it writes.

## Principles

Every package must beat the best-known libraries of its kind on developer experience and on speed, and prove it with
performance tests and side-by-side lessons. Write code that is fast and elegant at once:
[Principles](.github/docs/en/CONTRIBUTING.md#-principles).

## Quick start

You need Node.js 24+ and npm 10+. Fork `method-hub/Jext` on GitHub first, then clone your fork and add `upstream`:

```bash
git clone https://github.com/<your-username>/Jext.git
cd Jext
git remote add upstream https://github.com/method-hub/Jext.git
npm ci
npm run tests:guardian
```

`npm ci` also installs the Git hooks that check every commit and push.

## Pull Request Process

1. Start from an [issue](https://github.com/method-hub/Jext/issues): describe the bug or idea, or pick an open one.
2. Create a branch from `develop`, for example `feat/collection-shuffle`. `develop` collects the work, `main` holds
   only released code.
3. Write the code together with its tests, with your AI agent.
4. Update the docs the change touches (`ARCHITECTURE.md` in `en/` and `ru/`, JSDoc), add a changeset for a
   user-visible change (`npm run changeset`) and an ADR if you made an architectural decision.
5. Run `npm run prettier`, `npm run lint` and `npm run tests:guardian`.
6. Commit with [Conventional Commits](https://www.conventionalcommits.org/) and open a Pull Request to `develop` using
   the template.

## Commit messages

```text
<type>(<scope>): <short description>
```

- **Types:** `feat` `fix` `docs` `style` `refactor` `perf` `test` `ci` `chore`
- **Scopes:** `main` `docs` `deps` `ci` `format` `git` `other`, or a package: `collection` `http` `jext`

## Working with AI agents (required)

Jext is developed on AI rails: every pull request is made with an agent (Claude Code, Codex, Cursor, Gemini…) that
reads [AGENTS.md](AGENTS.md). One task stays in one scope of [scopes.yaml](scopes.yaml) and passes
`npm run scope:check -- <scope>`; the agent signs its commits with `Co-authored-by`. The process: give the agent the
issue, talk the task through, let it ask questions and argue, choose the best option, implement it with tests,
refactor, run the checks, update the docs and ADRs, then commit, push and open a PR. You review every line.
Details: [Development with AI Agents](.github/docs/en/CONTRIBUTING.md#-development-with-ai-agents).

## Proposing a new module

Know a JavaScript or Web API well? Take a module that is not built yet from the
[issues](https://github.com/method-hub/Jext/issues), or suggest one with the "Module proposal" template: a deep
research report on the API (the research mode of a model, with sources), the API and its specification, what the module adds over the native one, browser support, pitfalls, a comparison with other
libraries and the interfaces you propose. After the discussion comes a pull request with the spec, an ADR, the
architecture and the interfaces, without the implementation. The maintainer decides. Details:
[Proposing a new module](.github/docs/en/CONTRIBUTING.md#-proposing-a-new-module).

## More

- [Code of Conduct](CODE_OF_CONDUCT.md) · [Security policy](SECURITY.md)
- [Architecture](.github/docs/en/ARCHITECTURE.md) · [Архитектура](.github/docs/ru/ARCHITECTURE.md)
- [Architecture decision records](.github/docs/adr/en/README.md)
- [MIT License](LICENSE)
