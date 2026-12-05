<div align="center">
  <img src=".github/logo/logo.jpeg" alt="Jext" width="200">
  <p><i>A modern, fast, and feature-rich TypeScript library designed to simplify complex tasks.</i></p>
  <p>
  <a href="https://github.com/method-hub/Jext/actions/workflows/main.yml"><img src="https://img.shields.io/github/actions/workflow/status/method-hub/Jext/main.yml?branch=main&label=ci&style=flat-square&labelColor=1f2430" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-3b82f6?style=flat-square&labelColor=1f2430" alt="License: MIT"></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/typescript-5.5-3b82f6?logo=typescript&logoColor=white&style=flat-square&labelColor=1f2430" alt="TypeScript 5.5"></a>
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/node-%E2%89%A524-10b981?logo=nodedotjs&logoColor=white&style=flat-square&labelColor=1f2430" alt="Node.js 24 or newer"></a>
  <a href="https://www.conventionalcommits.org/"><img src="https://img.shields.io/badge/commits-conventional-6366f1?style=flat-square&labelColor=1f2430" alt="Conventional Commits"></a>
  <a href="AGENTS.md"><img src="https://img.shields.io/badge/AI%20agents-AGENTS.md-6366f1?style=flat-square&labelColor=1f2430" alt="AI agents: AGENTS.md"></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-10b981?style=flat-square&labelColor=1f2430" alt="PRs welcome"></a>
  </p>
</div>

---

### 🧪 Project Status & Goals

**Jext** is currently under active development. Our mission is twofold, and this is what makes the project unique.
On one hand, we are building a **powerful, decomposed, and performant tool** for solving real-world, production-level 
tasks. We strive for a clean architecture and high-quality code to make Jext a reliable asset in any web developer's toolkit.

On the other hand, Jext is an **open educational playground**. We know how motivation can fade when working on pet projects
that risk being shelved and never seeing the light of day. Jext solves this problem. We have intentionally brought together
nearly the entire spectrum of modern web technologies under one roof:

- **Browser APIs**: From the DOM and Web Workers to low-level Web Crypto and WebSockets.
- **JavaScript & CSS**: Deep dives into the core language includes Houdini and TypedOM.
- **Paradigms**: Elegant functional programming.
- **Computer Science**: Classic algorithms and data structures.

This makes the project a living, constantly updated knowledge base. You can learn Web APIs by reading the source code and 
documentation, suggest improvements, and see your contribution become part of a large, meaningful whole. 

Your code won't be a "surrogate" that nobody needs—it will become part of a tool that other developers will use.
Join us to learn, create, and make web development better together

## 💡 Jext Philosophy

**Jext** (from **JsEXTensions** or **JsnEXT**) is our answer to the challenges of modern web development. Imagine a
Swiss Army knife for the JavaScript world: an incredibly versatile yet precise and convenient tool for any task.

At its core, Jext is built on an ambitious idea: to provide developers with a single, comprehensive toolkit that not
only encompasses the **entire browser API** (from the DOM and BOM to WebGL and WebSockets) but also extends it with a
rich set of ready-to-use libraries, data structures, and algorithms.

The key principle of our philosophy is **radical modularity**. Despite its vast arsenal of features, Jext is designed as
a fully decomposed system. Need a single string utility? Just import it without pulling in anything extra.
Want to use our Canvas abstraction? Grab only the Canvas module.

Jext gives you absolute freedom of choice: use it as a pinpoint tool for a specific task or as a full-fledged platform
covering all aspects of your project. We support both an elegant **functional style** with chainable calls and a classic
**imperative approach**, allowing you to write clean, efficient, and maintainable code in the way that suits you best.

Every package has one bar to clear: **beat the best-known libraries of its kind on developer experience and on
speed**. Not "as good as", but shorter, clearer code for the same task and faster results on the same data. We do not
take this on faith: performance tests run each package against its competitors, and the lessons solve the same task
with jext and with the popular alternatives side by side.

## 🔧 No Chaos, Only Harness

![Raise the Harness!](.github/docs/images/harness.jpeg)

Jext is written by AI agents, and a human commands them. To keep an army of agents from turning into chaos, each of
them works inside a harness: a set of rules and checks that cannot be bypassed.

- **AGENTS.md** is one charter for every model: the package structure, the test format, the code style, how to write
  documentation.
- **Standards**: the implementation must follow the specifications: RFC, WHATWG, ECMAScript. A module that works with
  HTTP follows RFC 9110; one that works with URLs follows the WHATWG URL Standard. A departure from a standard is
  allowed only with an ADR that explains why.
- **ADR**: every architectural decision is written down, and an agent must follow it, not reinvent it.
- **Budgets**: every module has its own priorities, written in its specification: for one it is the bundle size, for
  another speed, for a third memory use. Size and Performance tests compare the module with the best competitors on
  every PR, and a budget cannot be exceeded.
- **CI**: the `ci`, `docs` and `scope` checks are required; without them nothing gets into `develop`.
- **Tests**: every scenario in its own file, negative cases are required, every fix has a regression test.
- **AI council**: Claude, Codex, Gemini and DeepSeek review every PR independently.

An agent can make mistakes; the harness will not let a mistake reach a release.

## ⚔ Agentic Development

![If you can't beat them, lead them!](.github/docs/images/agentic.jpeg)

If you can't beat them, lead them.

We do not compete with AI at typing code, we give it tasks. A human decides what to build and why, and the agents do
the work. That is why in Jext agents are required for contributors too.

1. Take an issue.
2. Point your agent (Claude Code, Codex, Gemini CLI, Cursor) at [AGENTS.md](AGENTS.md).
3. Let it work inside the same harness as we do: the same rules, standards, tests and budgets.
4. Open a PR: the AI council reviews it, and a maintainer makes the decision.

Want to propose a new module? Start with a Deep Research report (a real study with sources, not a chat) and attach it
to the issue. We discuss the module's architecture together: people and agents. Whoever types the code, the result
must be a reference.

## 📚 Documentation

We've prepared detailed documentation to help you get up to speed quickly and start using the full power of the library.

*   [**Documentation in Russian**](.github/docs/ru/README.md)
*   [**Documentation in English**](.github/docs/en/README.md)
*   [**Architecture and monorepo (RU)**](.github/docs/ru/ARCHITECTURE.md)
*   [**Architecture and monorepo (EN)**](.github/docs/en/ARCHITECTURE.md)
*   [**Architecture decision records**](.github/docs/adr/en/README.md)

## 🤝 Contributing

We always welcome new ideas and help with development! Start with [CONTRIBUTING.md](CONTRIBUTING.md): it sums up how to
set up the project, the pull request process, the commit rules and how we work with AI agents, and links to the full
guides.

*   [**Contributor Guide (EN)**](.github/docs/en/CONTRIBUTING.md)
*   [**Contributor Guide (RU)**](.github/docs/ru/CONTRIBUTING.md)

---
<div align="center">
  <p>Made with ❤️ by the Jext team</p>
</div>
