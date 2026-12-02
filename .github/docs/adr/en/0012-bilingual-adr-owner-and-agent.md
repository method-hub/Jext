# 0012. ADRs in English and Russian, with the person and the agent behind each decision

[Русская версия](../ru/0012-bilingual-adr-owner-and-agent.md)

- Status: accepted
- Date: 2026-12-02
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude (Claude Code)

## Context

[0001](0001-record-architecture-decisions.md) made ADRs English only, and the site showed them only in English: the
Russian menu linked to the English pages. Every other human document is in both languages (`docs/{en,ru}/`), and
the "why" of a decision is what a new contributor needs most. Most records are now proposed and written by AI
agents and accepted by a person, but a record does not say who took the decision or which agent wrote it. Commits
have the same gap: Claude adds a `Co-authored-by` line, Codex and others do not, so the history of GitHub does not
show which agent took part.

## Decision

- Every ADR folder (`.github/docs/adr/`, `packages/<pkg>/adr/`) has `en/` and `ru/` with the same file names, like
  `docs/{en,ru}/`. A record and its index line are written in both languages in the same change, and agents search
  and edit both. English is canonical: when the two disagree, the Russian text is fixed. `npm run docs:check` fails
  on a record without its pair, and the site shows the Russian records under `/ru/dev/<pkg>/adr/` and
  `/ru/dev/repo/adr/`.
- The header of a record has two more lines. `Owner:` is the GitHub nick and email of the person who took the
  decision and answers for it; it is always a person, never an agent. `Agent:` is the AI model that proposed and
  wrote the record, as exactly as the agent knows it, or `none`. Every record before this one gets `Owner:
  DenisLopatin` (the maintainer who accepted them) and `Agent: Gemini`, the agent that wrote them. These lines,
  the language link and the status line are the only changes allowed in an accepted record.
- An agent that wrote any part of a commit ends its message with `Co-authored-by: <Agent> <email>`, with the email
  of its vendor's GitHub account, so GitHub shows the agent next to the person, who stays the author. The known
  addresses are listed in `AGENTS.md` › Commits and changes.

This supersedes the language ("in English") and the flat folder layout of [0001](0001-record-architecture-decisions.md).

## Consequences

Each record costs two texts, but accepted records do not change, so a translation is written once. Links to a
record include its language folder (`adr/en/0004-…`, `adr/ru/0004-…`), and a Russian document links to Russian
records. For every decision the history shows who answers for it and which agent wrote it, in the record and in the
commits.

## Alternatives considered

- Keep ADRs English only: Russian readers of the site get the "why" in another language.
- English records in `adr/` and translations in `adr/ru/`: two layouts for one thing, unlike `docs/{en,ru}/`.
- Machine translation when the site is built: needs a service and the network at build time, and nobody reviews it.
- The author from git history only: a squash merge records who merged, not who decided, and the agent is lost.
