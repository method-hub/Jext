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

## 🔧 Raise the Harness!

![Raise the Harness!](../images/harness.jpeg)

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

![If you can't beat them, lead them!](../images/agentic.jpeg)

If you can't beat them, lead them.

We do not compete with AI at typing code, we give it tasks. A human decides what to build and why, and the agents do
the work. That is why in Jext agents are required for contributors too.

1. Take an issue.
2. Point your agent (Claude Code, Codex, Gemini CLI, Cursor) at [AGENTS.md](../../../AGENTS.md).
3. Let it work inside the same harness as we do: the same rules, standards, tests and budgets.
4. Open a PR: the AI council reviews it, and a maintainer makes the decision.

Want to propose a new module? Start with a Deep Research report (a real study with sources, not a chat) and attach it
to the issue. We discuss the module's architecture together: people and agents. Whoever types the code, the result
must be a reference.
