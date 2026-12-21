# Agent skills

[Русская версия](../ru/SKILLS.md)

Jext ships skills for AI agents: short instructions an agent loads when it writes code with a Jext library. With them
Claude Code, Cursor, Codex, Gemini CLI and other agents use the current API, install the right plugin and handle
`{ data, error }` instead of guessing from another HTTP client. Skills are not part of the npm packages: you install
them into your project or your agent once.

## The skills

| Skill | What it covers |
| --- | --- |
| `jext-http` | Overview: core and plugins, which skill to open |
| `jext-http-core` | Requests, `{ data, error }`, headers, query, body, timeout, abort, `extend`, `.as()` |
| `jext-http-migrate` | Moving from axios, ky, ofetch or fetch |
| `jext-http-retry`, `jext-http-dedupe`, `jext-http-cache`, `jext-http-queue`, `jext-http-paginate`, `jext-http-auth`, `jext-http-hooks`, `jext-http-same-origin`, `jext-http-sse`, `jext-http-ndjson`, `jext-http-progress`, `jext-http-xml`, `jext-http-csv`, `jext-http-html`, `jext-http-form`, `jext-http-binary`, `jext-http-charset`, `jext-http-schema`, `jext-http-mock`, `jext-http-decoder` | One skill per plugin: the name is the import path, `jext-http-retry` covers `@metapraxis/jext-http/retry` |

The sources are in [`skills/`](../../../skills/README.md) of the repository: `skills/http/<name>/SKILL.md`.

## Install with skills.sh

[skills.sh](https://skills.sh) installs skills from a GitHub repository into the folder of your agent. Run it in the
root of your project:

```sh
npx skills add method-hub/jext                                # choose skills and agents interactively
npx skills add method-hub/jext --skill '*'                    # every Jext skill
npx skills add method-hub/jext --skill 'jext-http*'           # every skill of jext-http
npx skills add method-hub/jext --skill jext-http jext-http-core  # the overview and the core only
npx skills add method-hub/jext --skill jext-http-retry        # one plugin
npx skills add method-hub/jext --skill 'jext-http*' -a cursor # for one agent: claude-code, cursor, codex…
npx skills add method-hub/jext --list                         # list the skills without installing
```

Update the installed skills with `npx skills update`.

## Install in Claude Code

The repository is also a Claude Code plugin marketplace (`.claude-plugin/marketplace.json`) with two plugins:
`jext` (every skill) and `jext-http` (the skills of the HTTP client).

```text
/plugin marketplace add method-hub/jext
/plugin install jext-http@jext
/plugin install jext@jext
```

Update with `/plugin marketplace update jext`.

## Install by hand

Copy the folders you need from `skills/http/` into the skills folder of your agent, for example
`.claude/skills/` for Claude Code. Each folder is self-contained.

## For contributors

Skills are written in English. A change to the public API of a plugin, or a new plugin, updates or adds its skill
in the same pull request; the folder name is the `name` of its `SKILL.md`.
