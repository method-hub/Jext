<div align="center">
  <img src=".github/logo/logo.jpeg" alt="Jext" width="200">
  <p><i>Strictly typed TypeScript utilities and extensions for web development: fast, small and pleasant to use.</i></p>
  <p>
  <a href="https://github.com/method-hub/Jext/actions/workflows/main.yml"><img src="https://img.shields.io/github/actions/workflow/status/method-hub/Jext/main.yml?branch=main&label=ci&style=flat-square&labelColor=1f2430" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-3b82f6?style=flat-square&labelColor=1f2430" alt="License: MIT"></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/typescript-6.0-3b82f6?logo=typescript&logoColor=white&style=flat-square&labelColor=1f2430" alt="TypeScript 6.0"></a>
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/node-%E2%89%A524-10b981?logo=nodedotjs&logoColor=white&style=flat-square&labelColor=1f2430" alt="Node.js 24 or newer"></a>
  <a href="https://www.conventionalcommits.org/"><img src="https://img.shields.io/badge/commits-conventional-6366f1?style=flat-square&labelColor=1f2430" alt="Conventional Commits"></a>
  <a href="AGENTS.md"><img src="https://img.shields.io/badge/AI%20agents-AGENTS.md-6366f1?style=flat-square&labelColor=1f2430" alt="AI agents: AGENTS.md"></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-10b981?style=flat-square&labelColor=1f2430" alt="PRs welcome"></a>
  </p>
</div>


---

## What Jext is

**Jext** (from **JsEXTensions**) is a set of TypeScript libraries for web development with no runtime dependencies.
Every package solves one task and is installed on its own: need HTTP, install the HTTP client, and nothing else gets
into your bundle.

Every package has one bar to clear: **beat the best-known libraries of its kind on speed, on size and on developer
experience**. Not "as good as", but shorter, clearer code for the same task, fewer bytes in the bundle and faster
results on the same data. We do not take this on faith: Size tests compare the package's size with its competitors
and fail CI over the budget, Performance tests race it against the same competitors, and the lessons solve one task
with Jext and with the popular alternatives side by side.

The project is under active development, and the packages are not on npm yet.

## 📦 Packages

| Package | What it is |
| --- | --- |
| [`@metapraxis/jext-http`](packages/http/README.md) | HTTP client: fetches a resource and returns it already parsed by Content-Type. The core is about 3.7 KB min + gzip; everything else (retries, cache, SSE, progress, CSV, XML…) is a plugin |
| [`@metapraxis/jext-collection`](packages/collection/README.md) | `collection(value)` wraps an array, string, number, boolean or object into a typed chainable object; `Set`, `Map` and `ArrayBuffer` are plugins |
| [`@metapraxis/jext`](packages/jext/README.md) | Both packages in one import, plus a UMD build for a `<script>` tag without a bundler |

```ts
import { collection, http } from '@metapraxis/jext';

const { data: user, error } = await http.send<{ id: number; tags: string[] }>('/api/user');

if (!error) {
    collection(user.tags).filter((tag) => tag !== 'draft').get();
}
```

## 💡 Philosophy

Jext is meant to be a Swiss Army knife for the JavaScript world: a versatile yet precise tool for any task. The
long-term goal is to cover the browser APIs (from the DOM and Fetch to Web Crypto, Workers and WebSockets) and extend
them with ready-to-use data structures and algorithms. Today HTTP and collections are ready; the next modules will
start as proposals in issues.

The key principle is **radical modularity**. A package is a small core and plugins in subpath exports: an app bundles
only what it imports. The functional style with chainable calls and plain imperative code are supported alike; pick
the one that suits you.

## 🔧 Harness: rules that cannot be bypassed

Jext follows an agentic development model: a human is the architect of a subsystem, and AI agents write the code. To
keep the quality predictable, the agents work inside a harness: a set of rules and checks that cannot be bypassed.

- **AGENTS.md** is the one set of project rules: the package structure, the test format, the code style, how to write
  documentation. Agents and people read it alike.
- **Standards.** The implementation follows the specifications: RFC, WHATWG, ECMAScript. A module that works with
  HTTP follows RFC 9110; one that works with URLs follows the WHATWG URL Standard. A departure from a standard is
  allowed only with an ADR that explains why.
- **Specifications and ADRs.** Every package states what it must do, and every architectural decision is written
  down with its reasons: they are followed, not reinvented.
- **Budgets.** Every package has its own priorities: bundle size, speed, memory. Size and Performance tests compare
  it with the best competitors, and a budget cannot be exceeded.
- **Tests.** Every scenario in its own file, negative cases are required, every fix has a regression test.
- **CI.** The `ci`, `docs` and `scope` checks are required; without them nothing gets into `develop`.
- **Review.** AI reviewers (Claude, Codex, Gemini, DeepSeek) look at every PR independently, and a maintainer makes
  the decision.

An agent can make mistakes; the harness and the human who answers for the code will not let a mistake reach a release.

## ⚔ Agentic Development

Every subsystem in Jext has an architect, and the architect is a human. They decide what to build and why: the API,
the module's boundaries, the requirements in the specification, the decisions in ADRs, the size and speed budgets.

AI agents implement the subsystem. They get a task within the accepted architecture and work inside the harness: the
same rules, standards, tests and budgets for everyone.

An agent writes the code but does not answer for it. The human who leads the subsystem and opens the PR is fully
responsible for every line, for the architecture, the tests and the documentation.

What it looks like for a contributor:

1. Take an issue or propose your own subsystem.
2. Design the solution: what changes in the API, which requirements go into the specification, whether it needs an
   ADR.
3. Hand the implementation to your agent (Claude Code, Codex, Gemini CLI, Cursor) and give it [AGENTS.md](AGENTS.md).
4. Check the result: you answer for it, not the agent.
5. Open a PR: AI reviewers look at it, and a maintainer makes the decision.

Want to propose a new module? Start with a Deep Research report (a real study with sources, not a chat) and attach it
to an issue from the "Module proposal" template. We discuss the module's architecture together, people and agents,
and the implementation starts once it is accepted.

## 📚 Documentation

- [Documentation in English](.github/docs/en/README.md) · [in Russian](.github/docs/ru/README.md)
- [Architecture and monorepo](.github/docs/en/ARCHITECTURE.md) ([RU](.github/docs/ru/ARCHITECTURE.md))
- [Architecture decision records](.github/docs/adr/en/README.md)
- [Agent skills](.github/docs/en/SKILLS.md) ([RU](.github/docs/ru/SKILLS.md)): teach your AI agent the Jext API, `npx skills add method-hub/jext`

## 🤝 Contributing

We welcome ideas, bug reports and pull requests. Start with [CONTRIBUTING.md](CONTRIBUTING.md): how to set up the
project, the pull request process and the commit rules. The full guides:
[English](.github/docs/en/CONTRIBUTING.md) · [Русский](.github/docs/ru/CONTRIBUTING.md).

---
<div align="center">
  <p>Made with ❤️ by the Jext team · MIT</p>
</div>
