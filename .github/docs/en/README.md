## 💡 Jext Philosophy

**Jext** (from **JsEXTensions** or **JsnEXT**) is our answer to the challenges of modern web development. Imagine a
Swiss Army knife for the JavaScript world: an incredibly versatile yet precise and convenient tool for any task.

At its core, Jext is built on an ambitious idea: to give developers one toolkit that will in time cover the **browser
APIs** (from the DOM and BOM to WebGL and WebSockets) and extend them with ready-to-use libraries. Today the HTTP
client (`@metapraxis/jext-http`) and collections (`@metapraxis/jext-collection`) are ready; the rest will come module
by module.

The key principle is **radical modularity**. Jext is designed as a fully decomposed system: a package is a small core
and plugins, and an app loads only what it imports. We support both an elegant **functional style** with chainable
calls and a classic **imperative approach**, so you write clean, maintainable code the way that suits you best.

Every package has one bar to clear: **beat the best-known libraries of its kind on speed, on size and on developer
experience**. Not "as good as", but shorter, clearer code for the same task, fewer bytes in the bundle and faster
results on the same data. We do not take this on faith: Size and Performance tests run each package against its
competitors, and the lessons solve the same task with Jext and with the popular alternatives side by side.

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
3. Hand the implementation to your agent (Claude Code, Codex, Gemini CLI, Cursor) and give it [AGENTS.md](../../../AGENTS.md).
4. Check the result: you answer for it, not the agent.
5. Open a PR: AI reviewers look at it, and a maintainer makes the decision.

Want to propose a new module? Start with a Deep Research report (a real study with sources, not a chat) and attach it
to an issue from the "Module proposal" template. We discuss the module's architecture together, people and agents,
and the implementation starts once it is accepted.

## 🤖 Agent skills

Writing code with an AI agent? Install the Jext skills, and it uses the current API of `@metapraxis/jext-http`
and its plugins instead of guessing from another client:

```sh
npx skills add method-hub/jext
```

In Claude Code: `/plugin marketplace add method-hub/jext`, then `/plugin install jext-http@jext`. Every command and
the list of skills: [Agent skills](SKILLS.md).

## 📚 Where to start

- [Architecture and monorepo](ARCHITECTURE.md): how packages, aliases, tests and builds fit together
- [Testing](TESTING.md): the test types and the reference tests
- [Contributing](CONTRIBUTING.md): setup, pull requests, commits, proposing a new module
- [Agent skills](SKILLS.md): skills that teach AI agents the Jext API, and how to install them
- [Releasing](RELEASING.md): the `develop` and `main` branches, changesets, publishing
- [Architecture decision records](../adr/en/README.md) and [requirements for every package](../spec/en/README.md)
