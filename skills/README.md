# Skills

Agent skills for **using** the Jext libraries in an app: Claude Code, Cursor, Codex, Gemini CLI and other agents that
read `SKILL.md`. They are not instructions for working on this repository (that is [AGENTS.md](../AGENTS.md)).

| Folder | What it holds |
| --- | --- |
| `skills/http/` | `@metapraxis/jext-http`: `jext-http` (overview), `jext-http-core`, `jext-http-migrate` and one `jext-http-<plugin>` per plugin |
| `skills/` (top level) | skills about several packages together; empty for now |

A skill name is the import path: `jext-http-retry` covers `@metapraxis/jext-http/retry`.

Install, update and per-agent commands: [Agent skills](../.github/docs/en/SKILLS.md).

```sh
npx skills add method-hub/jext                       # choose interactively
npx skills add method-hub/jext --skill 'jext-http*'  # every jext-http skill
```

Rules for authors: English only; the folder name equals `name` in the front matter, and `description` is a quoted
string (a `: ` inside an unquoted one breaks the YAML); a change to a plugin's public
API, or a new plugin, updates or adds its skill in the same pull request.
